import SwiftUI

@main
struct AccordApp: App {
    @StateObject private var web = PageAccord.shared
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            ZStack {
                VuePage(web: web)
                    .ignoresSafeArea()
                if web.horsLigne {
                    VStack(spacing: 16) {
                        Text("Accord n'a pas pu se charger")
                            .font(.title2.bold())
                        Text("Vérifiez la connexion internet, puis réessayez.")
                        Button("Réessayer") { web.charger() }
                            .buttonStyle(.borderedProminent)
                    }
                    .multilineTextAlignment(.center)
                    .padding()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(Color(.systemBackground))
                }
            }
            .statusBarHidden()
            .persistentSystemOverlays(.hidden)
            // Une touche au bord de l'écran ne doit pas ouvrir le centre de contrôle
            .defersSystemGestures(on: .all)
            .onChange(of: phase, initial: true) { _, p in
                UIApplication.shared.isIdleTimerDisabled = p == .active
                if p == .active { web.piano.actualiser() }
            }
        }
    }
}

struct VuePage: UIViewRepresentable {
    let web: PageAccord
    func makeUIView(context: Context) -> UIView { web.vue }
    func updateUIView(_ uiView: UIView, context: Context) {}
}
