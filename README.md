<img src="icones/programaqui-128.png" alt="" width="96">

# Programaqui

Programa livre para aprender a programar, em português, para **Windows** e **Linux**. Irmão do [Digitaqui](https://github.com/elias-rs/digitaqui) e do [Clicaqui](https://github.com/elias-rs/clicaqui).
Feito em Rust, sem anúncios, sem conta na internet e com Python de verdade embutido. São 685 lições em oito jornadas.

> Projeto vibecodado: feito com IA. [Saiba mais](#feito-com-ia).

![Editor com uma lição](docs/editor.png)

## O que tem nesta versão

- **Jornada de Python completa, 320 lições:** lógica, programação imperativa, avançada, orientação a objetos, estrutura de dados, interface gráfica e jogos.
- **Jornada de Git e GitHub, 40 lições:** um terminal de treino, com o desenho da história ao lado. Nada mexe nos seus arquivos.
- **Jornada de Web, 75 lições:** HTML, CSS e JavaScript, com a página funcionando ao lado do código. Não precisa instalar nada. As últimas lições usam o Node.js.
- **Java, Kotlin, C#, Swift e Rust, 50 lições cada:** do primeiro programa a um projeto, com o compilador de verdade do seu computador. É a primeira etapa dessas jornadas.
- **Instalação passo a passo:** cada linguagem tem uma lição com os comandos para copiar, no Windows e no Linux, e um botão que confere se deu certo. O programa não baixa nem instala nada sozinho.
- **Janelas e jogos de verdade:** o código com `tkinter` abre a janela dentro do programa, e o mesmo código funciona no Python do computador.
- **Conferência automática:** o programa compara o resultado, as janelas e os arquivos com o que foi pedido e diz o que falta. Os erros mais comuns dos compiladores são explicados em português.
- **Aulas com voz e desenho:** cada lição começa com uma explicação animada, com legenda. São duas vozes, Dora e Alex.
- **Python 3.14 embutido:** nada para instalar. Os erros aparecem em português, com o que fazer.
- **Documentação dentro do programa:** o tutorial oficial do Python 3.14 em português, mais 44 páginas de consulta e 51 guias próprios: lógica, janelas, jogos, testes, Git, instalação e cada linguagem. Tem busca, e os exemplos abrem no editor. Cada lição leva à página certa.
- **Digitar junto:** as letras cinza mostram o código, e a pessoa digita por cima.
- **Editor livre:** crie seus próprios arquivos, um pode usar o outro, e execute.
- **Infantil:** 15 fases com um robô, para começar antes de ler código.
- **14 temas** e **escala da interface** de 80% a 150%.

| Jogo feito em uma lição | Jornada de Git |
| --- | --- |
| ![Jogo](docs/jogo.png) | ![Git](docs/git.png) |

| Página da Web ao lado do código | Java com o compilador do computador |
| --- | --- |
| ![Web](docs/web.png) | ![Java](docs/java.png) |

| Início | Aula | Infantil |
| --- | --- | --- |
| ![Início](docs/inicio.png) | ![Aula](docs/aula.png) | ![Infantil](docs/infantil.png) |

## O que vem depois

Mais etapas nas linguagens novas: programação avançada, estruturas de dados, telas e projetos. Também um simulador de celular para SwiftUI e Jetpack Compose.

## Privacidade e segurança

- O perfil pede só um apelido e uma senha. O progresso fica no computador, cifrado.
- O programa **não usa a internet**. A exceção é o botão “Procurar atualização”.
- O código em Python e as páginas da Web rodam isolados dentro da janela: não leem os arquivos do computador nem acessam a internet.
- O código em Java, Kotlin, C#, Swift, Rust e Node.js roda **direto no computador**, com as permissões de quem abriu o programa, como em qualquer editor. Execute só o código que você escreveu ou entendeu.
- Quem entra como visitante não deixa nada gravado.

Mais detalhes em [PRIVACIDADE.md](PRIVACIDADE.md) e [SECURITY.md](SECURITY.md).

## Limites desta versão

- Foi testado principalmente em um Linux virtual e por um robô que faz as 685 lições e as 15 fases. As linguagens instaladas foram testadas no Linux; no Windows, ainda falta. Falta testar em mais computadores e com alunos.
- No Linux, a voz das aulas precisa dos pacotes `gstreamer1.0-plugins-base` e `gstreamer1.0-plugins-good`.
- Uma pequena parte da documentação ainda não foi traduzida pela comunidade e aparece em inglês.
- As lições de Compose e SwiftUI explicam a ideia das telas, mas elas não rodam aqui: isso pede o Android Studio ou o Xcode.
- As janelas usam uma versão própria do `tkinter`, com as peças mais comuns. O Python embutido não instala pacotes com pip.
- O Git das lições é um simulador com os comandos do dia a dia. Ele não substitui o Git do computador.
- O executável do Windows não tem assinatura digital, e o sistema pode avisar que ele é desconhecido.

## Compilar

Precisa do [Rust](https://rustup.rs). No Debian ou Ubuntu, instale também `libwebkit2gtk-4.1-dev`.

```sh
cargo run --release -p programaqui
cargo test --workspace
```

| Pasta | O que é |
| --- | --- |
| `crates/nucleo` | Perfis, senhas, cifra, detecção do computador e consulta de versão |
| `crates/programa` | A janela e a conversa entre as telas e o núcleo |
| `licoes` | Os textos das lições e dos guias, e o programa que confere todas |
| `ui` | Telas, lições, vozes e o Python. Vão dentro do executável |
| `pacotes` | Montagem dos pacotes de Linux e Windows |

Quer ajudar? Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Feito com IA

**Este projeto foi vibecodado:** o código, os textos e os desenhos foram feitos com inteligência artificial (Claude, da Anthropic), a partir das ideias, das decisões e da direção de [elias-rs](https://github.com/elias-rs). O código passou por testes automáticos, mas não por uma revisão profissional. Se encontrar um erro, abra uma *issue*.

## Licença

[MIT](LICENSE). O que vem de outros projetos mantém a própria licença:

- Python, pelo [Pyodide](https://pyodide.org): PSF e MPL 2.0, em `ui/py/LICENCA.txt`.
- Documentação do Python e sua tradução: licença PSF, em `ui/doc/LICENCA.txt`.
- Vozes geradas com o [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M): Apache 2.0.
- Fontes Inter e JetBrains Mono: OFL, em `ui/fontes`.

