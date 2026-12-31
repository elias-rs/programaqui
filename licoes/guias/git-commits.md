# Git: guardar versões
O trabalho passa por três lugares: a **pasta**, onde você edita; a **preparação**, onde você separa o que vai entrar; e a **história**, onde ficam os commits.

## Ver a situação {situacao}
```
git status
git status -s
```
O segundo mostra tudo em uma linha por arquivo: `??` é novo, `M` mudou, `A` vai entrar e `D` foi apagado.

## Preparar {preparar}
```
git add receita.txt
git add receita.txt notas.txt
git add .
```
O ponto prepara tudo o que mudou na pasta. Confira com `git status` antes.

## Guardar {guardar}
```
git commit -m "Acrescenta a receita de bolo"
```
Para arquivos que o Git já acompanha, `-am` prepara e guarda de uma vez. Arquivos novos continuam precisando do `git add`.
```
git commit -am "Corrige a quantidade de leite"
```

## Boas mensagens {mensagens}
- Comece com um verbo: *corrige*, *acrescenta*, *remove*.
- Diga o que muda, em até umas 50 letras.
- Um assunto por commit. Se precisar de *e também*, talvez sejam dois.

## Ver a história {historico}
| Comando | O que mostra |
| `git log` | Todos os commits, do mais novo para o mais velho |
| `git log --oneline` | Uma linha por commit |
| `git log --oneline --graph --all` | O desenho de todos os ramos |
| `git log -3` | Só os três últimos |
| `git show CÓDIGO` | O que mudou em um commit |

`HEAD` é o commit em que você está. `HEAD~1` é o anterior, `HEAD~2`, o de antes, e assim por diante.

## Ver a diferença {diferenca}
| Comando | Compara |
| `git diff` | A pasta com a preparação |
| `git diff --staged` | A preparação com o último commit |
| `git diff HEAD~1 HEAD` | Dois commits |
| `git diff main..outro` | Dois ramos |

As linhas com `-` saíram, e as com `+` entraram.
