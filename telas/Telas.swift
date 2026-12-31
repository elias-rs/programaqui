// SwiftUI de treino do Programaqui: as peças mais usadas, com os mesmos nomes do SwiftUI da Apple.
// Escrito do zero para as lições. Cada tela vira um desenho em texto, que o programa mostra no celular simulado.
import Foundation

protocol View {
    associatedtype Body: View
    @ViewBuilder var body: Body { get }
}
private func nunca() -> Never { fatalError() }
extension Never: View { var body: Never { return nunca() } }

/// Uma peça já desenhada
indirect enum Valor {
    case texto(String), numero(Double), logico(Bool), peca(No), pecas([No])
    var json: String {
        switch self {
        case .texto(let t): return aspas(t)
        case .numero(let n): return n == n.rounded() && abs(n) < 1e9 ? String(Int(n)) : String(n)
        case .logico(let b): return b ? "true" : "false"
        case .peca(let p): return p.json
        case .pecas(let l): return "[" + l.map(\.json).joined(separator: ",") + "]"
        }
    }
}
private func aspas(_ t: String) -> String {
    var r = "\""
    for c in t.unicodeScalars {
        switch c {
        case "\"": r += "\\\""
        case "\\": r += "\\\\"
        case "\n": r += "\\n"
        default: r += c.value < 32 ? " " : String(c)
        }
    }
    return r + "\""
}
final class No {
    var d: [String: Valor]
    init(_ tipo: String, _ d: [String: Valor] = [:]) { self.d = d; self.d["t"] = .texto(tipo) }
    var json: String { "{" + d.keys.sorted().map { aspas($0) + ":" + d[$0]!.json }.joined(separator: ",") + "}" }
}

/// Guarda os @State entre um desenho e outro e as ações de cada peça
final class Mesa {
    static var m = Mesa()
    var guardados: [String: AnyObject] = [:]
    var acoes: [(rotulo: String, tipo: String, faz: (String) -> Void)] = []
    func registra(_ rotulo: String, _ tipo: String, _ faz: @escaping (String) -> Void) -> Valor {
        acoes.append((rotulo, tipo, faz))
        return .numero(Double(acoes.count - 1))
    }
}
protocol Primitiva { func desenha(_ cam: String) -> [No] }
private protocol Estado { func liga(_ chave: String) }

func desenhaPeca<V: View>(_ v: V, _ cam: String) -> [No] {
    if let p = v as? Primitiva { return p.desenha(cam) }
    let aqui = cam + "/" + String(describing: V.self)
    for f in Mirror(reflecting: v).children {
        if let e = f.value as? Estado { e.liga(aqui + "." + (f.label ?? "")) }
    }
    return desenhaPeca(v.body, aqui)
}

private final class Guarda<T> { var v: T; init(_ v: T) { self.v = v } }
@propertyWrapper struct State<T>: Estado {
    private final class Lugar { var g: Guarda<T>; init(_ v: T) { g = Guarda(v) } }
    private let lugar: Lugar
    init(wrappedValue: T) { lugar = Lugar(wrappedValue) }
    var wrappedValue: T { get { lugar.g.v } nonmutating set { lugar.g.v = newValue } }
    var projectedValue: Binding<T> { let l = lugar.g; return Binding(get: { l.v }, set: { l.v = $0 }) }
    fileprivate func liga(_ k: String) {
        if let g = Mesa.m.guardados[k] as? Guarda<T> { lugar.g = g } else { Mesa.m.guardados[k] = lugar.g }
    }
}
@propertyWrapper struct Binding<T> {
    let get: () -> T
    let set: (T) -> Void
    init(get: @escaping () -> T, set: @escaping (T) -> Void) { self.get = get; self.set = set }
    var wrappedValue: T { get { get() } nonmutating set { set(newValue) } }
    var projectedValue: Binding<T> { self }
    static func constant(_ v: T) -> Binding<T> { Binding(get: { v }, set: { _ in }) }
}
extension Binding where T: MutableCollection & RandomAccessCollection, T.Index == Int {
    subscript(i: Int) -> Binding<T.Element> {
        Binding<T.Element>(get: { get()[i] }, set: { var l = get(); l[i] = $0; set(l) })
    }
}

struct Grupo: View, Primitiva {
    let l: [(String) -> [No]]
    var body: Never { return nunca() }
    func desenha(_ cam: String) -> [No] { l.enumerated().flatMap { $1(cam + "\($0)") } }
}
@resultBuilder struct ViewBuilder {
    static func buildExpression<V: View>(_ v: V) -> Grupo { Grupo(l: [{ desenhaPeca(v, $0) }]) }
    static func buildBlock(_ g: Grupo...) -> Grupo { Grupo(l: g.map { x in { x.desenha($0) } }) }
    static func buildOptional(_ g: Grupo?) -> Grupo { g ?? Grupo(l: []) }
    static func buildEither(first g: Grupo) -> Grupo { Grupo(l: [{ g.desenha($0 + "s") }]) }
    static func buildEither(second g: Grupo) -> Grupo { Grupo(l: [{ g.desenha($0 + "n") }]) }
    static func buildArray(_ g: [Grupo]) -> Grupo { Grupo(l: g.map { x in { x.desenha($0) } }) }
}

/// Uma peça pronta, feita de uma função que desenha
struct Peca: View, Primitiva {
    let f: (String) -> [No]
    var body: Never { return nunca() }
    func desenha(_ cam: String) -> [No] { f(cam) }
}
protocol FeitaDePeca: View, Primitiva { func peca(_ cam: String) -> No }
extension FeitaDePeca {
    var body: Never { return nunca() }
    func desenha(_ cam: String) -> [No] { [peca(cam)] }
}

// ----- Valores
struct Color: FeitaDePeca, Equatable {
    let v: String
    static let red = Color(v: "#ff3b30"), blue = Color(v: "#007aff"), green = Color(v: "#34c759"), yellow = Color(v: "#ffcc00"), orange = Color(v: "#ff9500")
    static let purple = Color(v: "#af52de"), pink = Color(v: "#ff2d55"), gray = Color(v: "#8e8e93"), black = Color(v: "#000000"), white = Color(v: "#ffffff")
    static let mint = Color(v: "#00c7be"), teal = Color(v: "#30b0c7"), indigo = Color(v: "#5856d6"), brown = Color(v: "#a2845e"), clear = Color(v: "transparent")
    static let primary = Color(v: "primary"), secondary = Color(v: "secondary")
    init(v: String) { self.v = v }
    init(red: Double, green: Double, blue: Double) { v = "rgb(\(Int(red * 255)),\(Int(green * 255)),\(Int(blue * 255)))" }
    func opacity(_ o: Double) -> Color { Color(v: "color-mix(in srgb,\(v) \(Int(o * 100))%,transparent)") }
    func peca(_ cam: String) -> No { No("cor", ["cor": .texto(v), "cresce": .logico(true)]) }
}
struct Font {
    let nome: String, tam: Double, peso: String
    static let largeTitle = Font(nome: "largeTitle", tam: 34, peso: ""), title = Font(nome: "title", tam: 28, peso: ""), title2 = Font(nome: "title2", tam: 22, peso: "")
    static let title3 = Font(nome: "title3", tam: 20, peso: ""), headline = Font(nome: "headline", tam: 17, peso: "semibold"), body = Font(nome: "body", tam: 17, peso: "")
    static let subheadline = Font(nome: "subheadline", tam: 15, peso: ""), footnote = Font(nome: "footnote", tam: 13, peso: ""), caption = Font(nome: "caption", tam: 12, peso: "")
    enum Weight: String { case light, regular, medium, semibold, bold, heavy }
    static func system(size: Double, weight: Weight = .regular) -> Font { Font(nome: "", tam: size, peso: weight == .regular ? "" : weight.rawValue) }
    func bold() -> Font { Font(nome: nome, tam: tam, peso: "bold") }
}
enum HorizontalAlignment: String { case leading, center, trailing }
enum VerticalAlignment: String { case top, center, bottom }
struct Alignment { let v: String
    static let center = Alignment(v: "center"), leading = Alignment(v: "leading"), trailing = Alignment(v: "trailing"), top = Alignment(v: "top"), bottom = Alignment(v: "bottom")
    static let topLeading = Alignment(v: "topLeading"), topTrailing = Alignment(v: "topTrailing"), bottomLeading = Alignment(v: "bottomLeading"), bottomTrailing = Alignment(v: "bottomTrailing")
}
struct Edge { struct Set: OptionSet { let rawValue: Int
    static let top = Set(rawValue: 1), bottom = Set(rawValue: 2), leading = Set(rawValue: 4), trailing = Set(rawValue: 8), horizontal: Set = [.leading, .trailing], vertical: Set = [.top, .bottom], all: Set = [.horizontal, .vertical] } }

// ----- Peças
struct Text: FeitaDePeca {
    let s: String
    init(_ s: String) { self.s = s }
    func peca(_ cam: String) -> No { No("texto", ["v": .texto(s)]) }
}
struct Image: FeitaDePeca {
    let n: String
    init(systemName: String) { n = systemName }
    func peca(_ cam: String) -> No { No("icone", ["v": .texto(n)]) }
}
struct Label: FeitaDePeca {
    let s: String, i: String
    init(_ s: String, systemImage: String) { self.s = s; i = systemImage }
    func peca(_ cam: String) -> No { No("linha", ["f": .pecas([No("icone", ["v": .texto(i)]), No("texto", ["v": .texto(s)])]), "esp": .numero(8)]) }
}
private func caixa<V: View>(_ t: String, _ c: V, _ cam: String, _ d: [String: Valor]) -> No {
    var d = d
    d["f"] = .pecas(desenhaPeca(c, cam + "/" + t))
    return No(t, d)
}
struct VStack<C: View>: FeitaDePeca {
    let a: HorizontalAlignment, e: Double?, c: C
    init(alignment: HorizontalAlignment = .center, spacing: Double? = nil, @ViewBuilder content: () -> C) { a = alignment; e = spacing; c = content() }
    func peca(_ cam: String) -> No { caixa("coluna", c, cam, ["al": .texto(a.rawValue), "esp": .numero(e ?? 8)]) }
}
struct HStack<C: View>: FeitaDePeca {
    let a: VerticalAlignment, e: Double?, c: C
    init(alignment: VerticalAlignment = .center, spacing: Double? = nil, @ViewBuilder content: () -> C) { a = alignment; e = spacing; c = content() }
    func peca(_ cam: String) -> No { caixa("linha", c, cam, ["al": .texto(a.rawValue), "esp": .numero(e ?? 8)]) }
}
struct ZStack<C: View>: FeitaDePeca {
    let a: Alignment, c: C
    init(alignment: Alignment = .center, @ViewBuilder content: () -> C) { a = alignment; c = content() }
    func peca(_ cam: String) -> No { caixa("camadas", c, cam, ["al": .texto(a.v)]) }
}
struct ScrollView<C: View>: FeitaDePeca {
    let c: C
    init(@ViewBuilder content: () -> C) { c = content() }
    func peca(_ cam: String) -> No { caixa("rola", c, cam, [:]) }
}
struct List<C: View>: FeitaDePeca {
    let c: C
    init(@ViewBuilder content: () -> C) { c = content() }
    init<D: RandomAccessCollection, I: Hashable, L: View>(_ d: D, id: KeyPath<D.Element, I>, @ViewBuilder linha: @escaping (D.Element) -> L) where C == ForEach<L> { c = ForEach(d, id: id, content: linha) }
    init<D: RandomAccessCollection, L: View>(_ d: D, @ViewBuilder linha: @escaping (D.Element) -> L) where C == ForEach<L>, D.Element: Identifiable { c = ForEach(d, content: linha) }
    func peca(_ cam: String) -> No { caixa("lista", c, cam, [:]) }
}
struct Section<C: View>: FeitaDePeca {
    let s: String, c: C
    init(_ s: String, @ViewBuilder content: () -> C) { self.s = s; c = content() }
    func peca(_ cam: String) -> No { caixa("secao", c, cam, ["v": .texto(s)]) }
}
struct Form<C: View>: FeitaDePeca {
    let c: C
    init(@ViewBuilder content: () -> C) { c = content() }
    func peca(_ cam: String) -> No { caixa("lista", c, cam, [:]) }
}
struct NavigationStack<C: View>: FeitaDePeca {
    let c: C
    init(@ViewBuilder content: () -> C) { c = content() }
    func peca(_ cam: String) -> No { caixa("navega", c, cam, [:]) }
}
struct ForEach<L: View>: View, Primitiva {
    let l: [(String, () -> L)]
    init<D: RandomAccessCollection, I: Hashable>(_ d: D, id: KeyPath<D.Element, I>, @ViewBuilder content: @escaping (D.Element) -> L) { l = d.map { x in ("\(x[keyPath: id])", { content(x) }) } }
    init<D: RandomAccessCollection>(_ d: D, @ViewBuilder content: @escaping (D.Element) -> L) where D.Element: Identifiable { l = d.map { x in ("\(x.id)", { content(x) }) } }
    init(_ d: Range<Int>, @ViewBuilder content: @escaping (Int) -> L) { l = d.map { x in ("\(x)", { content(x) }) } }
    var body: Never { return nunca() }
    func desenha(_ cam: String) -> [No] { l.flatMap { (id, f) in desenhaPeca(f(), cam + "[" + id + "]") } }
}
struct Spacer: FeitaDePeca { func peca(_ cam: String) -> No { No("espaco", ["cresce": .logico(true)]) } }
struct Divider: FeitaDePeca { func peca(_ cam: String) -> No { No("risco") } }
struct EmptyView: View, Primitiva { var body: Never { return nunca() }; func desenha(_ cam: String) -> [No] { [] } }
struct Circle: FeitaDePeca, Shape { func peca(_ cam: String) -> No { No("cor", ["cor": .texto("primary"), "canto": .numero(999), "circulo": .logico(true), "cresce": .logico(true)]) }; var canto: Double { 999 } }
struct Capsule: FeitaDePeca, Shape { func peca(_ cam: String) -> No { No("cor", ["cor": .texto("primary"), "canto": .numero(999), "cresce": .logico(true)]) }; var canto: Double { 999 } }
struct Rectangle: FeitaDePeca, Shape { func peca(_ cam: String) -> No { No("cor", ["cor": .texto("primary"), "cresce": .logico(true)]) }; var canto: Double { 0 } }
struct RoundedRectangle: FeitaDePeca, Shape { let cornerRadius: Double; func peca(_ cam: String) -> No { No("cor", ["cor": .texto("primary"), "canto": .numero(cornerRadius), "cresce": .logico(true)]) }; var canto: Double { cornerRadius } }
protocol Shape: View { var canto: Double { get } }
extension Shape { func fill(_ c: Color) -> some View { muda { $0.d["cor"] = .texto(c.v) } } }
extension Shape where Self == Circle { static var circle: Circle { Circle() } }
extension Shape where Self == Capsule { static var capsule: Capsule { Capsule() } }
extension Shape where Self == RoundedRectangle { static func rect(cornerRadius: Double) -> RoundedRectangle { RoundedRectangle(cornerRadius: cornerRadius) } }

private func rotulo(_ l: [No]) -> String {
    l.map { n in
        if case .texto(let t)? = n.d["v"], case .texto(let k)? = n.d["t"], k == "texto" || k == "icone" { return t }
        if case .pecas(let f)? = n.d["f"] { return rotulo(f) }
        return ""
    }.filter { !$0.isEmpty }.joined(separator: " ")
}
struct Button<C: View>: FeitaDePeca {
    let a: () -> Void, c: C
    init(action: @escaping () -> Void, @ViewBuilder label: () -> C) { a = action; c = label() }
    init(_ s: String, action: @escaping () -> Void) where C == Text { a = action; c = Text(s) }
    func peca(_ cam: String) -> No {
        let f = desenhaPeca(c, cam + "/b")
        return No("botao", ["f": .pecas(f), "id": Mesa.m.registra(rotulo(f), "toca") { _ in a() }])
    }
}
struct TextField: FeitaDePeca {
    let s: String, b: Binding<String>
    init(_ s: String, text: Binding<String>) { self.s = s; b = text }
    func peca(_ cam: String) -> No { No("campo", ["dica": .texto(s), "v": .texto(b.wrappedValue), "id": Mesa.m.registra(s, "digita") { b.wrappedValue = $0 }]) }
}
struct SecureField: FeitaDePeca {
    let s: String, b: Binding<String>
    init(_ s: String, text: Binding<String>) { self.s = s; b = text }
    func peca(_ cam: String) -> No { No("campo", ["dica": .texto(s), "v": .texto(b.wrappedValue), "segredo": .logico(true), "id": Mesa.m.registra(s, "digita") { b.wrappedValue = $0 }]) }
}
struct Toggle: FeitaDePeca {
    let s: String, b: Binding<Bool>
    init(_ s: String, isOn: Binding<Bool>) { self.s = s; b = isOn }
    func peca(_ cam: String) -> No { No("chave", ["v": .texto(s), "on": .logico(b.wrappedValue), "id": Mesa.m.registra(s, "liga") { _ in b.wrappedValue = !b.wrappedValue }]) }
}
struct Slider: FeitaDePeca {
    let b: Binding<Double>, r: ClosedRange<Double>
    init(value: Binding<Double>, in r: ClosedRange<Double> = 0...1) { b = value; self.r = r }
    func peca(_ cam: String) -> No { No("regua", ["v": .numero(b.wrappedValue), "min": .numero(r.lowerBound), "max": .numero(r.upperBound), "id": Mesa.m.registra("régua", "desliza") { if let n = Double($0) { b.wrappedValue = min(r.upperBound, max(r.lowerBound, n)) } }]) }
}
struct Stepper: FeitaDePeca {
    let s: String, b: Binding<Int>, r: ClosedRange<Int>
    init(_ s: String, value: Binding<Int>, in r: ClosedRange<Int> = -1_000_000...1_000_000) { self.s = s; b = value; self.r = r }
    func peca(_ cam: String) -> No {
        let menos = Mesa.m.registra("−", "toca") { _ in b.wrappedValue = max(r.lowerBound, b.wrappedValue - 1) }
        return No("passo", ["v": .texto(s), "menos": menos, "mais": Mesa.m.registra("+", "toca") { _ in b.wrappedValue = min(r.upperBound, b.wrappedValue + 1) }])
    }
}
struct ProgressView: FeitaDePeca {
    let v: Double, t: Double
    init(value: Double, total: Double = 1) { v = value; t = total }
    func peca(_ cam: String) -> No { No("progresso", ["v": .numero((v / t * 1000).rounded() / 1000)]) }
}

// ----- Modificadores
extension View {
    fileprivate func muda(_ f: @escaping (No) -> Void) -> some View {
        Peca { cam in let l = desenhaPeca(self, cam); l.forEach(f); return l }
    }
    fileprivate func embrulha(_ d: [String: Valor]) -> some View {
        Peca { cam in
            var d = d
            let f = desenhaPeca(self, cam)
            d["f"] = .pecas(f)
            if f.contains(where: { $0.d["cresce"] != nil }) && d["larg"] == nil { d["cresce"] = .logico(true) }
            return [No("caixa", d)]
        }
    }
    func font(_ x: Font) -> some View { muda { n in tudo(n) { if $0.d["tam"] == nil { $0.d["tam"] = .numero(x.tam) }; if !x.peso.isEmpty && $0.d["peso"] == nil { $0.d["peso"] = .texto(x.peso) } } } }
    func bold() -> some View { fontWeight(.bold) }
    func fontWeight(_ w: Font.Weight) -> some View { muda { n in tudo(n) { if $0.d["peso"] == nil { $0.d["peso"] = .texto(w.rawValue) } } } }
    func italic() -> some View { muda { n in tudo(n) { $0.d["ital"] = .logico(true) } } }
    func strikethrough(_ on: Bool = true) -> some View { muda { n in if on { tudo(n) { $0.d["risca"] = .logico(true) } } } }
    func foregroundStyle(_ c: Color) -> some View { muda { n in tudo(n) { if $0.d["frente"] == nil { $0.d["frente"] = .texto(c.v) } } } }
    func foregroundColor(_ c: Color) -> some View { foregroundStyle(c) }
    func tint(_ c: Color) -> some View { muda { $0.d["tinta"] = .texto(c.v) } }
    func padding(_ n: Double = 16) -> some View { embrulha(["pad": .texto("\(n) \(n) \(n) \(n)")]) }
    func padding(_ e: Edge.Set, _ n: Double = 16) -> some View { embrulha(["pad": .texto("\(e.contains(.top) ? n : 0) \(e.contains(.trailing) ? n : 0) \(e.contains(.bottom) ? n : 0) \(e.contains(.leading) ? n : 0)")]) }
    func background(_ c: Color) -> some View { embrulha(["fundo": .texto(c.v)]) }
    func background<S: Shape>(_ c: Color, in s: S) -> some View { embrulha(["fundo": .texto(c.v), "canto": .numero(s.canto)]) }
    func cornerRadius(_ r: Double) -> some View { muda { $0.d["canto"] = .numero(r) } }
    func clipShape<S: Shape>(_ s: S) -> some View { muda { $0.d["canto"] = .numero(s.canto) } }
    func opacity(_ o: Double) -> some View { muda { $0.d["opac"] = .numero(o) } }
    func shadow(radius: Double) -> some View { muda { $0.d["sombra"] = .numero(radius) } }
    func frame(width: Double? = nil, height: Double? = nil, alignment: Alignment = .center) -> some View {
        var d: [String: Valor] = ["al": .texto(alignment.v)]
        if let w = width { d["larg"] = .numero(w) }
        if let h = height { d["alt"] = .numero(h) }
        return embrulha(d)
    }
    func frame(maxWidth: Double, maxHeight: Double? = nil, alignment: Alignment = .center) -> some View {
        var d: [String: Valor] = ["al": .texto(alignment.v), "maxL": maxWidth.isInfinite ? .logico(true) : .numero(maxWidth), "cresce": .logico(true)]
        if let h = maxHeight { d["maxA"] = h.isInfinite ? .logico(true) : .numero(h) }
        return embrulha(d)
    }
    func disabled(_ x: Bool) -> some View { muda { n in if x { tudo(n) { $0.d["preso"] = .logico(true) } } } }
    func buttonStyle(_ s: Estilo) -> some View { muda { $0.d["estilo"] = .texto(s.v) } }
    func navigationTitle(_ s: String) -> some View { muda { $0.d["titulo"] = .texto(s) } }
    func onTapGesture(perform f: @escaping () -> Void) -> some View { muda { n in n.d["id"] = Mesa.m.registra(rotulo([n]), "toca") { _ in f() } } }
    func multilineTextAlignment(_ a: HorizontalAlignment) -> some View { muda { $0.d["alT"] = .texto(a.rawValue) } }
}
struct Estilo { let v: String; static let borderedProminent = Estilo(v: "cheio"), bordered = Estilo(v: "leve"), plain = Estilo(v: "nada"), borderless = Estilo(v: "nada") }
extension Double { static let maximo = Double.infinity }
private func tudo(_ n: No, _ f: (No) -> Void) {
    f(n)
    if case .pecas(let l)? = n.d["f"] { l.forEach { tudo($0, f) } }
}

/// Mostra a tela e espera os toques. Cada linha recebida é uma ação
func mostraTela<V: View>(_ v: V) {
    func pinta() {
        Mesa.m.acoes = []
        let l = desenhaPeca(v, "")
        print("\u{1}TELA" + (l.count == 1 ? l[0] : No("coluna", ["f": .pecas(l), "al": .texto("center"), "esp": .numero(8)])).json)
    }
    pinta()
    while let linha = readLine() {
        let p = linha.split(separator: " ", maxSplits: 1, omittingEmptySubsequences: false).map(String.init)
        let (verbo, resto) = (p[0], p.count > 1 ? p[1] : "")
        // Pelo número da peça, com #, ou pelo rótulo dela
        let q = resto.split(separator: "|", maxSplits: 1, omittingEmptySubsequences: false).map(String.init)
        let alvo = q.first ?? "", valor = q.count > 1 ? q[1] : ""
        let i = alvo.hasPrefix("#") ? Int(alvo.dropFirst()) : Mesa.m.acoes.firstIndex { $0.tipo == verbo && ($0.rotulo == alvo || alvo.isEmpty) }
        if let i, i >= 0, i < Mesa.m.acoes.count { Mesa.m.acoes[i].faz(valor) } else { print("\u{1}SEM" + alvo) }
        pinta()
    }
}
