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

A voz é gravada à parte, em `ui/voz`. Quem mudar uma fala precisa gravar de novo.
