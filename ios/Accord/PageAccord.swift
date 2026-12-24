import UIKit
import WebKit

/// La page Accord du site, avec le piano USB en plus. Le code du jeu reste dans index.html :
/// une correction publiée arrive ici sans réinstaller l'appli.
final class PageAccord: NSObject, ObservableObject {
    static let shared = PageAccord()

    @Published var horsLigne = false
    let piano = PianoMIDI()
    let vue: WKWebView
    private let adresse: URL

    override init() {
        var url = URL(string: "https://boulmaxx-dotcom.github.io/accord-piano/")!
        #if DEBUG
        // Essais : charger une copie locale du site
        if let locale = ProcessInfo.processInfo.environment["ACCORD_URL"], let u = URL(string: locale) { url = u }
        #endif
        adresse = url

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let pont = Bundle.main.url(forResource: "pont", withExtension: "js")!
        config.userContentController.addUserScript(WKUserScript(
            source: try! String(contentsOf: pont, encoding: .utf8),
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        vue = WKWebView(frame: .zero, configuration: config)
        super.init()

        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "accordMidi")
        vue.navigationDelegate = self
        vue.uiDelegate = self
        vue.scrollView.contentInsetAdjustmentBehavior = .never
        vue.scrollView.bounces = false
        #if DEBUG
        vue.isInspectable = true
        #endif

        piano.surPorts = { [weak self] ports in
            guard let json = try? JSONSerialization.data(withJSONObject: ports.map(\.pourPage)) else { return }
            self?.vue.evaluateJavaScript("window.accordApp?.ports(\(String(decoding: json, as: UTF8.self)))", completionHandler: nil)
        }
        piano.surNotes = { [weak self] id, octets in
            self?.vue.evaluateJavaScript("window.accordApp?.midi('\(id)',\(octets))", completionHandler: nil)
        }
        piano.demarrer()
        charger()
    }

    func charger() {
        horsLigne = false
        vue.load(URLRequest(url: adresse))
    }

    private func estAccord(_ origine: WKSecurityOrigin) -> Bool { origine.host == adresse.host }

    private func afficher(_ alerte: UIAlertController) -> Bool {
        guard var haut = vue.window?.rootViewController else { return false }
        while let p = haut.presentedViewController { haut = p }
        haut.present(alerte, animated: true)
        return true
    }
}

extension PageAccord: WKScriptMessageHandlerWithReply {
    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, estAccord(message.frameInfo.securityOrigin) else {
            return replyHandler(nil, "refusé")
        }
        piano.actualiser()
        replyHandler(piano.ports.map(\.pourPage), nil)
    }
}

extension PageAccord: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // Un lien vers un autre site s'ouvre dans Safari
        if let url = action.request.url, ["http", "https"].contains(url.scheme), url.host != adresse.host,
           action.targetFrame?.isMainFrame ?? true {
            UIApplication.shared.open(url)
            return decisionHandler(.cancel)
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { horsLigne = true }
    }

    // iOS peut arrêter la page en arrière-plan pour récupérer de la mémoire : écran blanc sans ce rechargement
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { charger() }
}

extension PageAccord: WKUIDelegate {
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        // iOS demande déjà l'accord du joueur pour le micro : pas de deuxième question
        decisionHandler(estAccord(origin) && type == .microphone ? .grant : .deny)
    }

    // confirm() de la page (supprimer un morceau importé) : sans ceci, la réponse serait toujours non
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Annuler", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        if !afficher(a) { completionHandler(false) }
    }
}
