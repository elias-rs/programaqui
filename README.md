<img src="icones/programaqui-128.png" alt="" width="96">

# Programaqui

Programa livre para aprender a programar, em português, para **Windows** e **Linux**. Irmão do [Digitaqui](https://github.com/elias-rs/digitaqui) e do [Clicaqui](https://github.com/elias-rs/clicaqui).
Feito em Rust, sem anúncios, sem conta na internet e com Python de verdade embutido.

> Projeto vibecodado: feito com IA. [Saiba mais](#feito-com-ia).

![Editor com uma lição](docs/editor.png)

## O que tem nesta versão

- **Jornada de Python, 60 lições:** 40 de Lógica, sem código, e as 20 primeiras de Programação imperativa, já no editor.
- **Aulas com voz e desenho:** cada lição começa com uma explicação animada, com legenda. São duas vozes, Dora e Alex.
- **Python 3.14 embutido:** nada para instalar. Os erros aparecem em português, com o que fazer.
- **Documentação dentro do programa:** o tutorial oficial do Python 3.14 em português e mais 16 páginas de consulta, com busca e exemplos que abrem no editor. Cada lição de código leva à página certa.
- **Digitar junto:** as letras cinza mostram o código, e a pessoa digita por cima.
- **Editor livre:** crie seus próprios arquivos e execute.
- **Infantil:** 15 fases com um robô, para começar antes de ler código.
- **14 temas** e **escala da interface** de 80% a 150%.

| Início | Aula | Infantil |
| --- | --- | --- |
| ![Início](docs/inicio.png) | ![Aula](docs/aula.png) | ![Infantil](docs/infantil.png) |

## O que vem depois

O resto da jornada de Python (até 320 lições), Git e GitHub e as jornadas de Web, Swift, Kotlin, Java, C# e Rust.

## Privacidade e segurança

- O perfil pede só um apelido e uma senha. O progresso fica no computador, cifrado.
- O programa **não usa a internet**. A exceção é o botão “Procurar atualização”.
- O código Python roda isolado dentro da janela: ele não lê os arquivos do computador nem acessa a internet.
- Quem entra como visitante não deixa nada gravado.

Mais detalhes em [PRIVACIDADE.md](PRIVACIDADE.md) e [SECURITY.md](SECURITY.md).

## Limites desta versão

- Foi testado principalmente em um Linux virtual e por um robô que faz as 60 lições e as 15 fases. Falta testar em mais computadores e com alunos.
- No Linux, a voz das aulas precisa dos pacotes `gstreamer1.0-plugins-base` e `gstreamer1.0-plugins-good`.
- Uma pequena parte da documentação ainda não foi traduzida pela comunidade e aparece em inglês.
- O Python embutido não abre janelas (tkinter) e não instala pacotes com pip.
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

