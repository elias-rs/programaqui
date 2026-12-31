# Git: ramos
Um ramo é uma linha do tempo separada. Use um para cada ideia, e o `main` continua sempre funcionando.
| Comando | O que faz |
| `git branch` | Lista os ramos |
| `git switch -c nome` | Cria e entra no ramo |
| `git switch nome` | Troca de ramo |
| `git switch -` | Volta para o ramo anterior |
| `git merge nome` | Junta o outro ramo no atual |
| `git branch -d nome` | Apaga um ramo já juntado |
| `git branch -D nome` | Apaga mesmo sem juntar |

> Em textos antigos você vai ver `git checkout nome` e `git checkout -b nome`. Eles fazem o mesmo que `switch`.

## Juntar {juntar}
Vá para o ramo que vai receber e chame o outro:
```
git switch main
git merge sucos
```
Se o `main` não andou desde que o ramo foi criado, ele só avança. É o **avanço rápido**. Se os dois andaram, o Git cria um **commit de mesclagem**, com dois pais.

## Comparar antes de juntar {comparar}
```
git log --oneline main..sucos
git diff main..sucos
```

## Etiquetas {etiquetas}
A etiqueta marca um commit para sempre. É usada para versões.
```
git tag v1.0.0
git push origin v1.0.0
git push --tags
```
Os três números querem dizer: mudança que quebra o que existia, novidade e correção.
