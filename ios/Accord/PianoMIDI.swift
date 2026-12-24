import CoreMIDI
import Foundation

/// Le piano branché en USB (ou en Bluetooth MIDI), lu par CoreMIDI.
/// Les fonctions de rappel arrivent sur le fil principal.
final class PianoMIDI {
    struct Port {
        let id: String, nom: String
        var pourPage: [String: String] { ["id": id, "name": nom] }
    }

    private(set) var ports: [Port] = []
    var surPorts: ([Port]) -> Void = { _ in }
    /// Trois octets par message : état, touche, force
    var surNotes: (_ id: String, _ octets: [UInt8]) -> Void = { _, _ in }

    private var client = MIDIClientRef()
    private var entree = MIDIPortRef()
    private var branches: Set<MIDIEndpointRef> = []

    func demarrer() {
        MIDIClientCreateWithBlock("Accord" as CFString, &client) { [weak self] avis in
            guard avis.pointee.messageID == .msgSetupChanged else { return }
            DispatchQueue.main.async { self?.actualiser() }
        }
        MIDIInputPortCreateWithProtocol(client, "Piano" as CFString, ._1_0, &entree) { [weak self] liste, source in
            let octets = Self.messages(liste)
            guard !octets.isEmpty else { return }
            let id = String(UInt32(truncatingIfNeeded: UInt(bitPattern: source)))
            DispatchQueue.main.async { self?.surNotes(id, octets) }
        }
        actualiser()
    }

    /// Relit ce qui est branché et écoute chaque nouvelle entrée
    func actualiser() {
        guard entree != 0 else { return }
        let sources = (0..<MIDIGetNumberOfSources()).map(MIDIGetSource).filter { $0 != 0 && Self.estUnPiano($0) }
        for s in branches.subtracting(sources) { MIDIPortDisconnectSource(entree, s) }
        for s in sources where !branches.contains(s) {
            MIDIPortConnectSource(entree, s, UnsafeMutableRawPointer(bitPattern: UInt(s)))
        }
        let change = branches != Set(sources)
        branches = Set(sources)
        ports = sources.map { Port(id: String($0), nom: Self.texte($0, kMIDIPropertyDisplayName) ?? "Piano") }
        if change { surPorts(ports) }
    }

    /// iOS peut lister une entrée « réseau » même sans rien de branché : elle ferait croire à un piano
    private static func estUnPiano(_ s: MIDIEndpointRef) -> Bool {
        var horsLigne: Int32 = 0
        MIDIObjectGetIntegerProperty(s, kMIDIPropertyOffline, &horsLigne)
        return horsLigne == 0 && texte(s, kMIDIPropertyDriverOwner) != "com.apple.AppleMIDIRTPDriver"
    }

    private static func texte(_ o: MIDIObjectRef, _ cle: CFString) -> String? {
        var v: Unmanaged<CFString>?
        guard MIDIObjectGetStringProperty(o, cle, &v) == noErr else { return nil }
        return v?.takeRetainedValue() as String?
    }

    /// Garde les messages de jeu (notes, pédale) ; l'horloge et les données propres à la marque sont ignorées
    private static func messages(_ liste: UnsafePointer<MIDIEventList>) -> [UInt8] {
        let longueurs = [1, 1, 1, 2, 2, 4, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4] // mots par message, selon son type
        let debut = MemoryLayout<MIDIEventPacket>.offset(of: \.words)!
        var octets: [UInt8] = []
        for paquet in liste.unsafeSequence() {
            let mots = UnsafeRawPointer(paquet).advanced(by: debut).assumingMemoryBound(to: UInt32.self)
            let n = Int(paquet.pointee.wordCount)
            var i = 0
            while i < n {
                let mot = mots[i], type = Int(mot >> 28)
                if type == 2 { octets += [UInt8(mot >> 16 & 0xFF), UInt8(mot >> 8 & 0xFF), UInt8(mot & 0xFF)] }
                i += longueurs[type]
            }
        }
        return octets
    }
}
