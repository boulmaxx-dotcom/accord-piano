import CoreMIDI
import XCTest
@testable import Accord

/// Un faux piano MIDI est branché, joué puis débranché : la vraie page doit suivre toute seule.
/// iOS n'autorise un faux piano que si l'appli a le mode d'arrière-plan « audio » :
/// .github/workflows/ios.yml l'ajoute pour l'essai seulement.
final class PianoTests: XCTestCase {
    @MainActor
    private func attendre(_ js: String, secondes: Double = 60) async throws {
        let fin = Date().addingTimeInterval(secondes)
        var vu: Any?
        while Date() < fin {
            vu = try? await PageAccord.shared.vue.evaluateJavaScript(js)
            if vu as? Bool == true { return }
            try await Task.sleep(for: .milliseconds(100))
        }
        let etat = try? await PageAccord.shared.vue.evaluateJavaScript("location.href+' | '+document.querySelector('#status')?.textContent")
        XCTFail("jamais vrai : \(js) (\(String(describing: vu)), \(String(describing: etat)))")
    }

    @MainActor
    func testPianoBranchéJouéDébranché() async throws {
        try await attendre("!!window.accordDebug && !!window.accordApp")
        try await attendre("accordDebug.S.src !== 'usb'")

        var client = MIDIClientRef(), piano = MIDIEndpointRef()
        XCTAssertEqual(MIDIClientCreateWithBlock("Essai" as CFString, &client, nil), noErr)
        XCTAssertEqual(MIDISourceCreateWithProtocol(client, "Faux Roland" as CFString, ._1_0, &piano), noErr)
        try await attendre("accordDebug.S.src === 'usb'", secondes: 15)

        // accord de deux notes, un relâchement (force 0) et une horloge : seules les deux notes comptent
        let avant = try await PageAccord.shared.vue.evaluateJavaScript("accordDebug.log.length") as? Int ?? 0
        var liste = MIDIEventList()
        let p = MIDIEventListInit(&liste, ._1_0)
        let mots: [UInt32] = [0x2090_3C64, 0x10F8_0000, 0x2090_4050, 0x2090_3C00]
        _ = MIDIEventListAdd(&liste, MemoryLayout<MIDIEventList>.size, p, 0, mots.count, mots)
        XCTAssertEqual(MIDIReceivedEventList(piano, &liste), noErr)
        try await attendre("accordDebug.log.slice(\(avant)).map(n => n.src + n.m).join() === 'usb60,usb64'", secondes: 10)

        MIDIEndpointDispose(piano)
        try await attendre("document.querySelector('#status').textContent.startsWith('Piano débranché')", secondes: 15)
        MIDIClientDispose(client)
    }
}
