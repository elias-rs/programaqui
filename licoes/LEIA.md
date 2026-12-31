# Como as lições são escritas

Cada arquivo `.txt` é uma etapa. Uma linha com `=== Unidade | página da documentação` começa uma unidade. Uma linha com `# Título | objetivo | arquivo.py` começa uma lição. Depois vêm os blocos, cada um com uma letra:

| Letra | O que é |
| --- | --- |
| `A:` | Uma parte da aula: a fala, com até 260 letras. O exemplo vem nas linhas de baixo |
| `P:` | Os passos da tarefa, separados por ponto e vírgula |
| `D:` | A dica |
| `I:` | O código inicial. Com um número, são as primeiras linhas da solução |
| `M:` | Uma solução. O programa compara o resultado dela com o da pessoa |
| `U:` | O que o código precisa usar, separado por vírgula |
| `E:` | Respostas digitadas, separadas por ponto e vírgula. Uma linha por caso |
| `T:` | O que fazer na janela para conferir: `clica Somar`, `digita 1 texto`, `tecla Right`, `passa 500` |
| `F:` | Um arquivo que já vem na pasta |
| `K:` | A página da documentação desta lição |
| `W:` | Projeto aberto: confere só se roda e se usa o que está em `U:` |
| `Q:` | Pergunta, resposta certa, duas erradas e a explicação, separadas por barra |
| `O:` | Enunciado e passos na ordem certa, separados por barra |

No arquivo de Git, `S:` prepara a pasta e `M:` são os comandos da solução. No exemplo da aula, `%` é um preparo que não aparece, `$` é um comando e `$!` é um comando que deve dar erro.

## As outras linguagens

`tronco.txt` guarda as 40 lições comuns: a mesma fala e a mesma tarefa, com o código em cada linguagem. Os arquivos `java.txt`, `kotlin.txt`, `csharp.txt`, `swift.txt`, `rust.txt`, `web.txt` e `web2.txt` têm o que é só de cada uma.

- Uma linha `@java`, `@kt`, `@cs`, `@swift`, `@rs` ou `@js` começa o código daquela linguagem. `@html` e `@css` são os arquivos de uma página.
- `---` separa as declarações (funções, classes) do corpo do programa. A moldura, como o `main`, é posta sozinha.
- `@@pergunta`, no Rust, vira a função que mostra uma pergunta e lê a resposta.
- `E: 4;6 => 10 | 24` diz as respostas digitadas e os pedaços que precisam aparecer, nessa ordem.
- `V: h1 color` compara a aparência calculada. `L: node` roda no Node.js. `W: instala` é a lição de instalação, com os passos em `ui/dados/instala.js`.

Para conferir, é preciso ter as linguagens instaladas:

```sh
cargo build --release --example oficina -p programaqui-nucleo
python3 licoes/linguas.py java kt cs swift rs web
python3 licoes/guias.py
```

A voz é gravada à parte, em `ui/voz`. Quem mudar uma fala precisa gravar de novo.
