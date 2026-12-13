import AppKit
import WebKit
import UniformTypeIdentifiers

// A native macOS host for the original CERBERA vector and font-generation engine.
// All web content is bundled locally. No network service or third-party runtime.
private let appName = "CERBERA Type Studio"
private let maxProjectBytes = 4_000_000
private let maxExportBytes = 100_000_000
private let projectType = UTType(exportedAs: "com.cerbera.typestudio.project", conformingTo: .json)

private func jsString(_ value: String) -> String {
    guard let data = try? JSONEncoder().encode(value), let result = String(data: data, encoding: .utf8) else { return "\"\"" }
    return result.replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
}

private final class StudioInfoPanel: NSPanel {
    override func cancelOperation(_ sender: Any?) { close() }
}

final class StudioApp: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandlerWithReply, NSMenuDelegate, NSMenuItemValidation {
    private var window: NSWindow!
    private var webView: WKWebView!
    private var indexURL: URL!
    private var ready = false
    private var panelActive = false
    private var projectURL: URL?
    private var queuedFiles: [URL] = []
    private var lastState: String?
    private var savedState: String?
    private var dirty = false
    private var quitting = false
    private var workspaceURL: URL {
        let root = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return root.appendingPathComponent("CERBERA Type Studio Source", isDirectory: true).appendingPathComponent("Workspace.json")
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        NSApp.appearance = NSAppearance(named: .darkAqua)
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else {
            fatalAlert("The bundled glyph engine is missing. Rebuild the application from the complete package.")
            return
        }
        indexURL = url.standardizedFileURL
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "cerbera")
        bootstrap(configuration.userContentController)
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = false
        webView.underPageBackgroundColor = NSColor(srgbRed: 17/255, green: 18/255, blue: 20/255, alpha: 1)
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1360, height: 900), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = appName
        window.backgroundColor = webView.underPageBackgroundColor
        window.contentMinSize = NSSize(width: 840, height: 560)
        window.tabbingMode = .disallowed
        window.collectionBehavior = [.fullScreenPrimary, .managed]
        window.isReleasedWhenClosed = false
        window.delegate = self
        window.contentView = webView
        window.center()
        window.setFrameAutosaveName("CERBERA Studio Window")
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(webView)
        installMenus()
        webView.loadFileURL(indexURL, allowingReadAccessTo: indexURL)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag { window?.makeKeyAndOrderFront(nil) }
        return true
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }

    private typealias Reply = (Any?, String?) -> Void
    private var associatedBytes: Data?
    private var recovering = false
    private var defaultState: String?
    private var modalShown = false
    private var exportBusy = false
    private var replacing = false
    private var recoveryBlocked = false
    private var recentMenu = NSMenu(title: "Open Recent")
    private var available: Bool {
        ready && !quitting && !panelActive && !replacing && !modalShown && window?.attachedSheet == nil
    }

    // Snapshot synchronously in the web process before deciding whether to replace anything.
    // In particular, text input and active range controls may still be awaiting a change event.
    private func capture(_ completion: @escaping (String?) -> Void) {
        webView.evaluateJavaScript("window.CerberaNative.flush()") { [weak self] value, error in
            guard let self = self else { completion(nil); return }
            guard let state = value as? String, state.utf8.count <= maxProjectBytes else {
                self.showError(error?.localizedDescription ?? "The current workspace could not be read.")
                completion(nil)
                return
            }
            self.track(state)
            completion(state)
        }
    }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard !quitting, !panelActive, !replacing, !exportBusy, window?.attachedSheet == nil else { return .terminateCancel }
        guard ready else { return .terminateNow }
        welcomePanel?.close()
        quitting = true
        capture { [weak self] state in
            guard let self = self, let state = state else { self?.finishTermination(false); return }
            if self.dirty {
                self.askToSave(state, quitting: true) { self.finishTermination($0) }
            } else {
                self.finishTermination(self.recoverablyStore(state))
            }
        }
        return .terminateLater
    }

    private func finishTermination(_ allow: Bool) {
        guard quitting else { return }
        quitting = false
        NSApp.reply(toApplicationShouldTerminate: allow)
    }

    func windowShouldClose(_ sender: NSWindow) -> Bool {
        guard available else { return !ready && !recovering }
        replacing = true
        capture { [weak self] state in
            guard let self = self else { return }
            self.replacing = false
            if let state = state, self.recoverablyStore(state) { sender.close() }
        }
        return false
    }

    func application(_ sender: NSApplication, openFiles filenames: [String]) {
        guard filenames.count == 1, let first = filenames.first, queuedFiles.isEmpty,
              !ready || available else { sender.reply(toOpenOrPrint: .cancel); return }
        welcomePanel?.close()
        queuedFiles = [URL(fileURLWithPath: first)]
        if ready { openQueuedFile() }
    }

    private func openQueuedFile() {
        guard available, let url = queuedFiles.first else { return }
        queuedFiles.removeAll()
        openDocument(url) { success in NSApp.reply(toOpenOrPrint: success ? .success : .cancel) }
    }

    private func fatalAlert(_ message: String) {
        let alert = NSAlert()
        alert.messageText = appName
        alert.informativeText = message
        alert.alertStyle = .critical
        alert.runModal()
        NSApp.terminate(nil)
    }

    private func showError(_ message: String) {
        let alert = NSAlert()
        alert.messageText = "CERBERA could not complete the operation"
        alert.informativeText = message
        alert.alertStyle = .warning
        if let window = window, window.isVisible, window.attachedSheet == nil {
            alert.beginSheetModal(for: window)
        } else { alert.runModal() }
    }

    private func ensureWindow() { window?.makeKeyAndOrderFront(nil) }

    private func updateWindow() {
        window?.representedURL = projectURL
        window?.title = projectURL.map { "\($0.deletingPathExtension().lastPathComponent) — \(appName)" } ?? appName
        window?.isDocumentEdited = dirty
    }

    private func track(_ state: String) {
        lastState = state
        let changed = savedState != state
        if changed != dirty { dirty = changed; updateWindow() }
    }

    private func writeAutosave(_ json: String) throws {
        let data = Data(json.utf8)
        guard data.count <= maxProjectBytes, let state = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              state["sample"] is String, state["overrides"] is [String: Any] else { throw StudioError.invalidProject }
        track(json)
        guard !recoveryBlocked else { throw StudioError.recovery }
        try FileManager.default.createDirectory(at: workspaceURL.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: workspaceURL, options: .atomic)
    }

    @discardableResult private func recoverablyStore(_ state: String) -> Bool {
        do { try writeAutosave(state); return true }
        catch { showError(error.localizedDescription); return false }
    }

    private func bootstrap(_ controller: WKUserContentController) {
        controller.removeAllUserScripts()
        var saved = lastState
        if saved == nil, FileManager.default.fileExists(atPath: workspaceURL.path) {
            do {
                let bytes = try readBytes(workspaceURL)
                guard let object = try JSONSerialization.jsonObject(with: bytes) as? [String: Any],
                      object["sample"] is String, let text = String(data: bytes, encoding: .utf8) else { throw StudioError.invalidProject }
                saved = text
            } catch { preserveDamagedRecovery() }
        }
        if let saved = saved {
            controller.addUserScript(WKUserScript(source: "window.__cerberaSaved = \(jsString(saved)); window.__cerberaReload = \(recovering);",
                                                   injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }

    private func preserveDamagedRecovery() {
        let backup = workspaceURL.deletingLastPathComponent().appendingPathComponent("Unreadable-\(UUID().uuidString).json")
        do {
            try FileManager.default.moveItem(at: workspaceURL, to: backup)
            DispatchQueue.main.async { self.showError("The previous workspace could not be restored. It was preserved as \(backup.path).") }
        } catch { recoveryBlocked = true; DispatchQueue.main.async { self.showError(StudioError.recovery.localizedDescription) } }
    }

    private func readBytes(_ url: URL) throws -> Data {
        guard url.isFileURL else { throw StudioError.invalidProject }
        let values = try url.resourceValues(forKeys: [.fileSizeKey, .isRegularFileKey])
        guard values.isRegularFile == true, (values.fileSize ?? maxProjectBytes + 1) <= maxProjectBytes else { throw StudioError.invalidProject }
        let data = try Data(contentsOf: url)
        guard data.count <= maxProjectBytes else { throw StudioError.invalidProject }
        return data
    }

    private func readProject(_ url: URL) throws -> String {
        guard ["cerbera", "json"].contains(url.pathExtension.lowercased()) else { throw StudioError.invalidProject }
        let bytes = try readBytes(url)
        guard let object = try JSONSerialization.jsonObject(with: bytes) as? [String: Any],
              object["format"] as? String == "cerbera-studio", object["settings"] is [String: Any],
              let json = String(data: bytes, encoding: .utf8) else { throw StudioError.invalidProject }
        guard let version = object["version"] as? Int, (1...4).contains(version) else { throw StudioError.unsupportedVersion }
        return json
    }

    private func adoptProject(_ url: URL, state: String, data: Data) {
        projectURL = url
        associatedBytes = data
        savedState = state
        // Keep the clean recovery baseline independent of any file URL.
        try? Data(state.utf8).write(to: workspaceURL.deletingLastPathComponent().appendingPathComponent("Saved.json"), options: .atomic)
        track(state)
        updateWindow()
        NSDocumentController.shared.noteNewRecentDocumentURL(url)
    }

    // AppKit can invoke completion before the old sheet detaches. Defer the
    // next document command until AppKit has finished restoring the window.
    private func afterSheet(_ body: @escaping () -> Void) {
        guard window.attachedSheet == nil else {
            DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(16)) { self.afterSheet(body) }
            return
        }
        panelActive = false
        body()
    }

    private func askToSave(_ state: String, quitting: Bool, completion: @escaping (Bool) -> Void) {
        ensureWindow()
        panelActive = true
        let alert = NSAlert()
        alert.messageText = "Save changes to \(projectURL?.lastPathComponent ?? "this workspace")?"
        alert.informativeText = quitting
            ? "Keep Draft restores this design on the next launch without changing your project file."
            : "Opening another design replaces the current workspace. Unsaved changes will be lost."
        alert.addButton(withTitle: "Save")
        alert.addButton(withTitle: "Cancel").keyEquivalent = "\u{1b}"
        alert.addButton(withTitle: "Don’t Save").hasDestructiveAction = true
        if quitting { alert.addButton(withTitle: "Keep Draft") }
        alert.beginSheetModal(for: window) { response in
            self.afterSheet {
                switch response {
                case .alertFirstButtonReturn:
                    self.save(state: state, filename: self.projectURL?.lastPathComponent ?? "Cerbera.cerbera", asNew: false) { result, error in
                        if let error = error { self.showError(error) }
                        completion((result as? [String: Bool])?["saved"] == true)
                    }
                case .alertThirdButtonReturn:
                    if quitting, let original = self.savedState ?? self.defaultState {
                        completion(self.recoverablyStore(original))
                    } else { completion(true) }
                case .alertSecondButtonReturn: completion(false)
                default: completion(quitting && self.recoverablyStore(state))
                }
            }
        }
    }

    private func confirmReplace(_ completion: @escaping (Bool) -> Void) {
        replacing = true
        capture { state in
            guard let state = state else { self.replacing = false; completion(false); return }
            let finish: (Bool) -> Void = { proceed in
                self.replacing = false
                completion(proceed)
            }
            if self.dirty { self.askToSave(state, quitting: false, completion: finish) }
            else { finish(true) }
        }
    }

    // The URL remains entirely in AppKit. Validate the candidate in the same engine as
    // standalone imports, before showing any discard prompt or changing association.
    private func openDocument(_ url: URL, completion: @escaping (Bool) -> Void) {
        guard available else { completion(false); return }
        ensureWindow()
        do {
            let json = try readProject(url)
            replacing = true
            webView.evaluateJavaScript("window.CerberaNative.validate(\(jsString(json)))") { value, _ in
                self.replacing = false
                guard value as? Bool == true else {
                    self.showError(StudioError.invalidProject.localizedDescription)
                    completion(false)
                    return
                }
                self.confirmReplace { proceed in
                    guard proceed else { completion(false); return }
                    // Saving in the confirmation sheet may have updated this very file.
                    guard let current = try? self.readProject(url), current == json || Data(current.utf8) == self.associatedBytes else {
                        self.showError(StudioError.externalChange.localizedDescription)
                        completion(false)
                        return
                    }
                    self.replacing = true
                    self.webView.evaluateJavaScript("window.CerberaNative.load(\(jsString(current))) && window.CerberaNative.snapshot()") { value, error in
                        self.replacing = false
                        guard let state = value as? String else {
                            self.showError(error?.localizedDescription ?? StudioError.invalidProject.localizedDescription)
                            completion(false)
                            return
                        }
                        self.adoptProject(url, state: state, data: Data(current.utf8))
                        completion(true)
                    }
                }
            }
        } catch { showError(error.localizedDescription); completion(false) }
    }

    private func chooseProject(_ reply: @escaping Reply) {
        guard available else { reply(["cancelled": true], nil); return }
        ensureWindow()
        panelActive = true
        let panel = NSOpenPanel()
        panel.title = "Open CERBERA Project"
        panel.prompt = "Open"
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.allowedContentTypes = [projectType, .json]
        panel.beginSheetModal(for: window) { response in
            self.afterSheet {
                guard response == .OK, let url = panel.url else { reply(["cancelled": true], nil); return }
                self.openDocument(url) { success in reply(["opened": success, "cancelled": !success], nil) }
            }
        }
    }

    // A v4 document cannot be read safely by earlier apps. Preserve the last
    // old-format bytes on the first in-place upgrade of a named project.
    private func projectVersion(_ settings: [String: Any]) -> Int {
        let size = settings["size"] as? Double ?? 126
        let weight = settings["weight"] as? Double ?? 500
        let overrides = settings["overrides"] as? [String: [String: Any]] ?? [:]
        return settings["spacing"] != nil || settings["fixedPairs"] != nil || size < 24 || size > 240 || weight < 100 || overrides.values.contains(where: { $0["vector"] != nil }) ? 4 : 3
    }

    private func save(state: String, filename: String, asNew: Bool, reply: @escaping Reply) {
        guard state.utf8.count <= maxProjectBytes, let settings = (try? JSONSerialization.jsonObject(with: Data(state.utf8))) as? [String: Any],
              settings["sample"] is String, settings["overrides"] is [String: Any],
              let bytes = try? JSONSerialization.data(withJSONObject: ["format": "cerbera-studio", "version": projectVersion(settings), "settings": settings],
                                                       options: projectVersion(settings) == 4 ? [.sortedKeys, .withoutEscapingSlashes] : [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]),
              bytes.count <= maxProjectBytes else { reply(nil, StudioError.invalidProject.localizedDescription); return }
        if !asNew, let url = projectURL, url.pathExtension.lowercased() == "cerbera" {
            do {
                guard let previous = try? readBytes(url), previous == associatedBytes else { throw StudioError.externalChange }
                if projectVersion(settings) == 4,
                   let old = try JSONSerialization.jsonObject(with: previous) as? [String: Any],
                   let version = old["version"] as? Int, version < 4 {
                    let stem = url.deletingPathExtension().lastPathComponent
                    var backup = url.deletingLastPathComponent().appendingPathComponent(stem + " (before v4).cerbera")
                    if FileManager.default.fileExists(atPath: backup.path) {
                        backup = url.deletingLastPathComponent().appendingPathComponent(stem + " (before v4 " + UUID().uuidString + ").cerbera")
                    }
                    try previous.write(to: backup, options: .withoutOverwriting)
                }
                try bytes.write(to: url, options: .atomic)
                adoptProject(url, state: state, data: bytes)
                reply(["saved": true], nil)
            } catch { reply(nil, error.localizedDescription) }
        } else {
            let base = filename.lowercased().hasSuffix(".cerbera.json") ? String(filename.dropLast(13)) : (filename as NSString).deletingPathExtension
            saveDialog(data: bytes, filename: base + ".cerbera", type: projectType, project: true, projectState: state, reply: reply)
        }
    }

    private func saveDialog(data: Data, filename: String, type: UTType, project: Bool, projectState: String?, reply: @escaping (Any?, String?) -> Void) {
        guard !panelActive else { reply(["saved": false], nil); return }
        ensureWindow()
        panelActive = true
        let panel = NSSavePanel()
        panel.title = project ? "Save CERBERA Project" : "Export Artwork or Typeface"
        panel.prompt = project ? "Save" : "Export"
        panel.canCreateDirectories = true
        panel.isExtensionHidden = false
        panel.allowsOtherFileTypes = false
        panel.allowedContentTypes = [type]
        panel.nameFieldStringValue = URL(fileURLWithPath: filename).lastPathComponent
        if let projectURL = projectURL { panel.directoryURL = projectURL.deletingLastPathComponent() }
        panel.beginSheetModal(for: window) { [weak self] result in
            guard let self = self else { reply(nil, "Studio unavailable"); return }
            self.afterSheet {
                guard result == .OK, let url = panel.url else { reply(["saved": false], nil); return }
                do {
                    guard url.pathExtension.lowercased() == (filename as NSString).pathExtension.lowercased() else {
                        reply(nil, "Choose the requested file extension.")
                        return
                    }
                    try data.write(to: url, options: .atomic)
                    if project, let state = projectState { self.adoptProject(url, state: state, data: data) }
                    reply(["saved": true], nil)
                } catch { reply(nil, error.localizedDescription) }
            }
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.webView === webView,
              message.frameInfo.request.url?.standardizedFileURL == indexURL,
              let body = message.body as? [String: Any], let action = body["action"] as? String else {
            replyHandler(nil, "Untrusted request"); return
        }
        guard ready || action == "ready" else { replyHandler(nil, "Workspace unavailable"); return }
        switch action {
        case "ready":
            guard !ready, let json = body["json"] as? String, json.utf8.count <= maxProjectBytes,
                  let defaults = body["defaults"] as? String, defaults.utf8.count <= maxProjectBytes else {
                replyHandler(nil, "Invalid workspace"); return
            }
            if body["recoveryFailed"] as? Bool == true { preserveDamagedRecovery() }
            defaultState = defaults
            if !recovering {
                // A recovered draft never acquires the right to overwrite a previously named file.
                let clean = try? readBytes(workspaceURL.deletingLastPathComponent().appendingPathComponent("Saved.json"))
                savedState = clean == Data(json.utf8) ? json : defaults
            }
            track(json)
            ready = true
            recovering = false
            updateWindow()
            replyHandler(true, nil)
            let openingFile = !queuedFiles.isEmpty
            openQueuedFile()
            // Present once per normal launch. File opens, content-process
            // recovery and New never interrupt the current task.
            if !didCheckWelcome {
                didCheckWelcome = true
                if !openingFile && !recoveryBlocked && body["recoveryFailed"] as? Bool != true &&
                    !UserDefaults.standard.bool(forKey: "CERBERAWelcomeHidden") {
                    DispatchQueue.main.async { [weak self] in
                        guard let self = self, self.available, self.projectURL == nil,
                              self.window.isVisible else { return }
                        self.showWelcome(nil)
                    }
                }
            }
        case "modal":
            guard let shown = body["shown"] as? Bool, let busy = body["busy"] as? Bool else {
                replyHandler(nil, "Invalid modal state"); return
            }
            modalShown = shown
            exportBusy = busy
            replyHandler(true, nil)
        case "autosave":
            guard let json = body["json"] as? String else { replyHandler(nil, "Invalid workspace"); return }
            do { try writeAutosave(json); replyHandler(true, nil) }
            catch { replyHandler(nil, error.localizedDescription) }
        case "openProject": chooseProject(replyHandler)
        case "saveProject":
            guard !panelActive, !replacing, !quitting, let json = body["json"] as? String, let filename = body["filename"] as? String,
                  filename.utf8.count < 240, filename == (filename as NSString).lastPathComponent,
                  (filename as NSString).pathExtension.lowercased() == "cerbera",
                  let state = body["state"] as? String, let asNew = body["asNew"] as? Bool,
                  json.utf8.count <= maxProjectBytes, state.utf8.count <= maxProjectBytes,
                  let obj = (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [String: Any],
                  obj["format"] as? String == "cerbera-studio", let version = obj["version"] as? Int, [3, 4].contains(version),
                  let settings = obj["settings"] as? NSDictionary,
                  let actual = try? JSONSerialization.jsonObject(with: Data(state.utf8)), settings.isEqual(actual) else {
                replyHandler(nil, "Invalid or busy project"); return
            }
            save(state: state, filename: filename, asNew: asNew, reply: replyHandler)
        case "export":
            guard !panelActive, !replacing, !quitting,
                  let filename = body["filename"] as? String, filename.utf8.count < 240, filename == (filename as NSString).lastPathComponent,
                  let mime = body["type"] as? String, let base64 = body["base64"] as? String,
                  base64.utf8.count <= (maxExportBytes * 4 / 3 + 8), let data = Data(base64Encoded: base64), data.count <= maxExportBytes else {
                replyHandler(nil, "Invalid or oversized export"); return
            }
            let ext = (filename as NSString).pathExtension.lowercased()
            let valid = (ext == "ttf" && mime == "font/ttf" && data.starts(with: [0,1,0,0])) ||
                (ext == "svg" && mime == "image/svg+xml" && data.starts(with: "<svg ".utf8)) ||
                (ext == "png" && mime == "image/png" && data.starts(with: [137,80,78,71,13,10,26,10]))
            guard valid, let type = UTType(filenameExtension: ext) else { replyHandler(nil, "Unsupported export format"); return }
            saveDialog(data: data, filename: filename, type: type, project: false, projectState: nil, reply: replyHandler)
        default: replyHandler(nil, "Unknown command")
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = navigationAction.request.url?.standardizedFileURL
        decisionHandler(!ready && url == indexURL && navigationAction.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { nil }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { showError(error.localizedDescription) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { showError(error.localizedDescription) }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false
        modalShown = false
        exportBusy = false
        replacing = false
        if let sheet = window.attachedSheet { window.endSheet(sheet, returnCode: .cancel) }
        if quitting { finishTermination(false) }
        recovering = true
        bootstrap(webView.configuration.userContentController)
        webView.loadFileURL(indexURL, allowingReadAccessTo: indexURL)
    }

    func validateMenuItem(_ item: NSMenuItem) -> Bool {
        if item.action == #selector(showAbout(_:)) || item.action == #selector(showStudio(_:)) { return !panelActive }
        if item.action == #selector(undo(_:)) || item.action == #selector(redo(_:)) {
            return available || (modalShown && !exportBusy && !panelActive)
        }
        return available
    }

    func menuNeedsUpdate(_ menu: NSMenu) {
        guard menu === recentMenu else { return }
        menu.removeAllItems()
        for url in NSDocumentController.shared.recentDocumentURLs {
            let item = menu.addItem(withTitle: url.lastPathComponent, action: #selector(openRecent(_:)), keyEquivalent: "")
            item.representedObject = url
            item.toolTip = url.path
            item.target = self
        }
        if menu.items.isEmpty { menu.addItem(withTitle: "No Recent Projects", action: nil, keyEquivalent: "") }
        else {
            menu.addItem(.separator())
            menu.addItem(withTitle: "Clear Menu", action: #selector(clearRecent(_:)), keyEquivalent: "").target = self
        }
    }

    @objc private func openRecent(_ item: NSMenuItem) {
        if let url = item.representedObject as? URL { openDocument(url) { _ in } }
    }
    @objc private func clearRecent(_ item: NSMenuItem) { NSDocumentController.shared.clearRecentDocuments(item) }

    private func run(_ expression: String) {
        guard available || (modalShown && !panelActive && !exportBusy && ["undo()", "redo()"].contains(expression)) else { NSSound.beep(); return }
        ensureWindow()
        webView.evaluateJavaScript("void (window.CerberaNative.\(expression))") { [weak self] _, error in
            if let error = error { self?.showError(error.localizedDescription) }
        }
    }
    @objc private func newProject(_ sender: Any?) {
        guard available else { return }
        ensureWindow()
        confirmReplace { [weak self] proceed in
            guard let self = self, proceed else { return }
            self.projectURL = nil
            self.associatedBytes = nil
            self.savedState = self.defaultState
            self.updateWindow()
            self.run("newProject()")
        }
    }
    @objc private func openProject(_ sender: Any?) { run("open()") }
    @objc private func saveProject(_ sender: Any?) { run("save()") }
    @objc private func saveAs(_ sender: Any?) { run("saveAs()") }
    @objc private func exportProject(_ sender: Any?) { run("export()") }
    @objc private func undo(_ sender: Any?) { run("undo()") }
    @objc private func redo(_ sender: Any?) { run("redo()") }
    @objc private func resetSettings(_ sender: Any?) { run("resetAllSettings()") }
    @objc private func tester(_ sender: Any?) { run("mode('tester')") }
    @objc private func inspector(_ sender: Any?) { run("mode('inspector')") }
    @objc private func compare(_ sender: Any?) { run("mode('compare')") }
    @objc private func guides(_ sender: Any?) { run("guides()") }
    @objc private func fit(_ sender: Any?) { run("fit()") }
    @objc private func invert(_ sender: Any?) { run("invert()") }
    @objc private func help(_ sender: Any?) { run("help()") }
    private var aboutPanel: NSPanel?
    private var welcomePanel: NSPanel?
    private var didCheckWelcome = false

    @objc private func showWelcome(_ sender: Any?) {
        guard available else { return }
        if let panel = welcomePanel { panel.makeKeyAndOrderFront(nil); return }
        presentInformation(welcome: true)
    }

    @objc private func setWelcomePreference(_ checkbox: NSButton) {
        UserDefaults.standard.set(checkbox.state == .on, forKey: "CERBERAWelcomeHidden")
    }

    @objc private func enterStudio(_ sender: Any?) {
        welcomePanel?.close()
        ensureWindow()
        window.makeFirstResponder(webView)
    }

    func windowDidBecomeKey(_ notification: Notification) {
        if let target = notification.object as? NSWindow, target === window,
           let panel = welcomePanel, panel.isVisible && !panel.isKeyWindow {
            panel.close()
        }
    }


    @objc private func showAbout(_ sender: Any?) {
        if let panel = aboutPanel { panel.makeKeyAndOrderFront(nil); return }
        presentInformation(welcome: false)
    }

    private func presentInformation(welcome: Bool) {
        let panel = StudioInfoPanel(contentRect: NSRect(x: 0, y: 0, width: welcome ? 650 : 448, height: welcome ? 534 : 358),
                            styleMask: [.titled, .closable, .fullSizeContentView], backing: .buffered, defer: false)
        panel.title = welcome ? "Welcome to CERBERA" : "About \(appName)"
        panel.titleVisibility = .hidden
        panel.titlebarAppearsTransparent = true
        panel.isMovableByWindowBackground = true
        panel.collectionBehavior = [.fullScreenAuxiliary, .moveToActiveSpace]
        panel.isRestorable = false
        panel.isReleasedWhenClosed = false
        panel.backgroundColor = NSColor(srgbRed: 23/255, green: 24/255, blue: 26/255, alpha: 1)
        let ink = NSColor(srgbRed: 243/255, green: 241/255, blue: 233/255, alpha: 1)
        let orange = NSColor(srgbRed: 250/255, green: 112/255, blue: 69/255, alpha: 1)
        let muted = NSColor(white: 0.71, alpha: 1)
        let content = panel.contentView!
        content.wantsLayer = true
        content.layer?.backgroundColor = panel.backgroundColor.cgColor
        func label(_ text: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat,
                   _ colour: NSColor, mono: Bool = false, weight: NSFont.Weight = .semibold) {
            let item = NSTextField(labelWithString: text)
            item.font = mono ? .monospacedSystemFont(ofSize: size, weight: .medium) : .systemFont(ofSize: size, weight: weight)
            item.textColor = colour
            item.sizeToFit()
            item.setFrameOrigin(NSPoint(x: x, y: y))
            content.addSubview(item)
        }
        func divider(_ frame: NSRect, _ colour: NSColor) {
            let view = NSView(frame: frame)
            view.wantsLayer = true
            view.layer?.backgroundColor = colour.cgColor
            content.addSubview(view)
        }
        func image(_ name: String, _ frame: NSRect, _ parent: NSView, _ description: String) {
            guard let url = Bundle.main.url(forResource: name, withExtension: "svg") else { return }
            let view = NSImageView(frame: frame)
            view.imageScaling = .scaleProportionallyUpOrDown
            view.image = NSImage(contentsOf: url)
            view.setAccessibilityLabel(description)
            parent.addSubview(view)
        }
        let info = Bundle.main.infoDictionary
        let version = info?["CFBundleShortVersionString"] as? String ?? ""
        let build = info?["CFBundleVersion"] as? String ?? ""
        let line = NSColor(white: 0.23, alpha: 1)
        if welcome {
            label("WELCOME TO", 33, 477, 11, orange, mono: true)
            image("Wordmark", NSRect(x: 34, y: 425, width: 328, height: 44), content, "CERBERA")
            label("TYPE STUDIO   /   V " + version, 460, 434, 11, muted, mono: true)
            label("Shape a typeface, test it in your own words and export a working font. All offline.",
                  33, 388, 14, ink, weight: .regular)
            divider(NSRect(x: 34, y: 367, width: 582, height: 1), line)
            let steps = [
                ("Design the family", "Set weight, width, height, curvature and spacing together."),
                ("Refine a glyph", "Unlock a character to move, bend or curve its outline."),
                ("Proof your text", "Compare designs and fine-tune optical spacing for pairs or passages."),
                ("Save and export", "Keep an editable project or export static and variable fonts, SVG or PNG.")
            ]
            for (i, step) in steps.enumerated() {
                let y = CGFloat(328 - 41 * i)
                label("0" + String(i + 1), 33, y + 1, 11, orange, mono: true)
                label(step.0, 62, y, 13, ink)
                label(step.1, 197, y, 12.5, NSColor(white: 0.78, alpha: 1), weight: .regular)
            }
            divider(NSRect(x: 34, y: 180, width: 582, height: 1), line)
            label("FONT PAIRINGS", 34, 144, 11, orange, mono: true)
            label("Try six companion typefaces", 33, 113, 19, ink)
            label("Open Font pairings below the glyph editor to compare your design with other families.",
                  34, 92, 12.5, muted, weight: .regular)
            divider(NSRect(x: 34, y: 73, width: 582, height: 1), line)
        } else {
            image("Wordmark", NSRect(x: 32, y: 270, width: 278, height: 40), content, "CERBERA")
            label("TYPE STUDIO   /   VERSION \(version)   /   BUILD \(build)", 31, 246, 11, muted, mono: true)
            divider(NSRect(x: 32, y: 224, width: 384, height: 1), NSColor(white: 0.23, alpha: 1))
            label("ORIGINAL TYPE DESIGN", 32, 189, 10.5, orange, mono: true)
            label("© 2026 CERBERA Type Studio", 31, 155, 20, ink)
            label("COMPANION TYPEFACES", 32, 116, 10.5, orange, mono: true)
            label("IBM Plex Sans, IBM Plex Mono, Source Serif 4 Italic,", 32, 91, 13, ink, weight: .regular)
            label("Source Sans 3, Barlow Semi Condensed and Inter", 32, 71, 13, ink, weight: .regular)
            label("See the CERBERA Studio Guide for font licenses.", 32, 36, 12, muted, weight: .regular)
        }
        if welcome {
            let check = NSButton(checkboxWithTitle: "Do not show this again", target: self, action: #selector(setWelcomePreference(_:)))
            check.state = UserDefaults.standard.bool(forKey: "CERBERAWelcomeHidden") ? .on : .off
            check.font = .systemFont(ofSize: 13)
            check.frame = NSRect(x: 34, y: 23, width: 245, height: 27)
            check.toolTip = "You can reopen this window from the Help menu."
            content.addSubview(check)
            let start = NSButton(title: "Open Studio", target: self, action: #selector(enterStudio(_:)))
            start.bezelStyle = .rounded
            start.bezelColor = orange
            start.keyEquivalent = "\r"
            start.frame = NSRect(x: 484, y: 14, width: 139, height: 43)
            content.addSubview(start)
            panel.defaultButtonCell = start.cell as? NSButtonCell
            welcomePanel = panel
        } else {
            aboutPanel = panel
        }
        panel.center()
        if welcome, let screen = window.screen {
            let rect = window.frame
            let origin = NSPoint(x: rect.midX - panel.frame.width/2, y: rect.midY - panel.frame.height/2)
            let ideal = NSRect(origin: origin, size: panel.frame.size)
            panel.setFrame(panel.constrainFrameRect(ideal, to: screen), display: false)
        }
        panel.makeKeyAndOrderFront(nil)
    }

    @objc private func showStudio(_ sender: Any?) { ensureWindow() }

    private func installMenus() {
        let root = NSMenu()
        func menu(_ title: String) -> NSMenu {
            let item = NSMenuItem(title: title, action: nil, keyEquivalent: ""); let result = NSMenu(title: title)
            item.submenu = result; root.addItem(item); return result
        }
        func add(_ menu: NSMenu, _ title: String, _ selector: Selector, _ key: String = "", _ modifiers: NSEvent.ModifierFlags = [.command], target: AnyObject? = nil, responder: Bool = false) {
            let item = NSMenuItem(title: title, action: selector, keyEquivalent: key)
            item.keyEquivalentModifierMask = modifiers; item.target = responder ? nil : (target ?? self); menu.addItem(item)
        }
        let app = menu(appName)
        add(app, "About \(appName)", #selector(showAbout(_:)))
        app.addItem(.separator()); add(app, "Hide \(appName)", #selector(NSApplication.hide(_:)), "h", target: NSApp)
        add(app, "Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option], target: NSApp)
        add(app, "Show All", #selector(NSApplication.unhideAllApplications(_:)), target: NSApp)
        app.addItem(.separator()); add(app, "Quit \(appName)", #selector(NSApplication.terminate(_:)), "q", target: NSApp)
        let file = menu("File")
        add(file, "New Workspace", #selector(newProject(_:)), "n")
        add(file, "Open Project…", #selector(openProject(_:)), "o")
        recentMenu.delegate = self
        file.addItem(withTitle: "Open Recent", action: nil, keyEquivalent: "").submenu = recentMenu
        file.addItem(.separator()); add(file, "Save Project", #selector(saveProject(_:)), "s")
        add(file, "Save Project As…", #selector(saveAs(_:)), "s", [.command, .shift])
        add(file, "Export…", #selector(exportProject(_:)), "e")
        file.addItem(.separator()); add(file, "Close Window", #selector(NSWindow.performClose(_:)), "w", responder: true)
        let edit = menu("Edit")
        add(edit, "Undo", #selector(undo(_:)), "z"); add(edit, "Redo", #selector(redo(_:)), "z", [.command, .shift])
        edit.addItem(.separator())
        add(edit, "Cut", #selector(NSText.cut(_:)), "x", responder: true)
        add(edit, "Copy", #selector(NSText.copy(_:)), "c", responder: true)
        add(edit, "Paste", #selector(NSText.paste(_:)), "v", responder: true)
        add(edit, "Select All", #selector(NSText.selectAll(_:)), "a", responder: true)
        edit.addItem(.separator())
        add(edit, "Reset All Settings", #selector(resetSettings(_:)))
        let view = menu("View")
        add(view, "Type Tester", #selector(tester(_:)), "1"); add(view, "Glyph Inspector", #selector(inspector(_:)), "2"); add(view, "Compare Designs", #selector(compare(_:)), "3")
        view.addItem(.separator()); add(view, "Toggle Guides", #selector(guides(_:)), "g"); add(view, "Toggle Fit", #selector(fit(_:)), "0"); add(view, "Invert Preview", #selector(invert(_:)), "i", [.command, .shift])
        view.addItem(.separator()); add(view, "Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control], responder: true)
        let windows = menu("Window")
        add(windows, "Minimise", #selector(NSWindow.performMiniaturize(_:)), "m", responder: true)
        add(windows, "Zoom", #selector(NSWindow.performZoom(_:)), responder: true)
        add(windows, "Show Studio", #selector(showStudio(_:)))
        NSApp.windowsMenu = windows
        let helpMenu = menu("Help")
        add(helpMenu, "Welcome to CERBERA", #selector(showWelcome(_:)))
        add(helpMenu, "CERBERA Studio Guide", #selector(help(_:)), "?", [.command, .shift]); NSApp.helpMenu = helpMenu
        NSApp.mainMenu = root
    }
}

private enum StudioError: LocalizedError {
    case invalidProject, unsupportedVersion, externalChange, recovery
    var errorDescription: String? {
        switch self {
        case .invalidProject: return "This project is malformed or exceeds the 4 MB project limit."
        case .unsupportedVersion: return "Unsupported project version. This edition reads CERBERA project versions 1 to 4."
        case .externalChange: return "The project changed on disk or is no longer available. Use Save Project As to keep your changes in a separate file."
        case .recovery: return "Workspace recovery is unavailable. Save the project in another location to keep your work."
        }
    }
}

let application = NSApplication.shared
let delegate = StudioApp()
application.delegate = delegate
application.run()
