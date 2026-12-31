# Git: voltar no tempo
Escolha o comando pelo lugar onde está o que você quer desfazer.
| Situação | Comando |
| Mudei o arquivo e me arrependi | `git restore arquivo` |
| Preparei o arquivo errado | `git restore --staged arquivo` |
| Errei a mensagem do último commit | `git commit --amend -m "Nova mensagem"` |
| Quero desfazer um commit já enviado | `git revert CÓDIGO` |
| Quero apagar commits que só eu tenho | `git reset` |
| Quero um arquivo de antes | `git restore --source CÓDIGO arquivo` |

> O `git restore arquivo` e o `git reset --hard` apagam mudanças que não foram guardadas. Elas não voltam.

## Desfazer com segurança {revert}
O `revert` cria um commit novo, que faz o contrário do escolhido. A história continua inteira, e por isso ele é o certo quando outras pessoas já receberam o commit.
```
git log --oneline
git revert 3f2a9c1
```

## Voltar o ramo {reset}
| Opção | O que acontece com as mudanças |
| `git reset --soft HEAD~1` | Continuam preparadas |
| `git reset HEAD~1` | Continuam na pasta |
| `git reset --hard HEAD~1` | São apagadas |

Use só em commits que ainda não foram enviados.

## Visitar uma versão {visitar}
```
git switch --detach HEAD~2
git switch main
```
O primeiro mostra a pasta como era. O segundo traz você de volta.

## Deixar arquivos de fora {ignorar}
Crie um arquivo chamado `.gitignore`, com um item por linha:
```
*.log
__pycache__/
.venv/
.env
```
O asterisco vale por qualquer nome. A barra no fim indica uma pasta. Guarde o próprio `.gitignore` no Git.

## Senhas e chaves {segredo}
Nada secreto deve entrar no Git. Se entrou:
- Troque a senha ou a chave no serviço, na mesma hora.
- Tire o arquivo do Git: `git rm --cached .env`
- Ponha o nome no `.gitignore` e faça um commit.

Apagar o arquivo não basta: ele continua nos commits antigos.

## Guardar para depois {stash}
| Comando | O que faz |
| `git stash` | Guarda as mudanças em uma gaveta e limpa a pasta |
| `git stash -u` | Guarda também os arquivos novos |
| `git stash list` | Mostra o que há na gaveta |
| `git stash pop` | Traz de volta |
