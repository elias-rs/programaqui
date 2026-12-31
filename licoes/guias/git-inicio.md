# Git: começar
O Git guarda as versões de uma pasta. Cada versão se chama **commit** e leva o autor, a data e uma mensagem. O Git trabalha no seu computador, sem internet. O **GitHub** é um site que guarda uma cópia do projeto e ajuda várias pessoas a trabalhar juntas.

## Instalar {instalar}
- **Windows**: baixe em git-scm.com e aceite as opções sugeridas.
- **Ubuntu, Debian e Mint**: `sudo apt install git`
- **Fedora**: `sudo dnf install git`

Abra um terminal novo e confira:
```
git --version
```

## Dizer quem você é {quem}
Faça uma vez em cada computador. O nome e o e-mail aparecem em todos os seus commits.
```
git config --global user.name "Seu nome"
git config --global user.email "voce@exemplo.com"
git config --list
```
> O e-mail fica visível no GitHub. Se preferir, use o endereço privado que o site oferece em Configurações, E-mails.

## Criar um repositório {init}
Repositório é uma pasta que o Git acompanha. Entre na pasta do projeto e use `git init`, uma vez só. O Git cria a pasta escondida `.git`, onde ficam as versões. Não mexa nela.
```
cd meu-projeto
git init
```

## Comandos de pasta {pastas}
| Comando | O que faz |
| `pwd` | Mostra em que pasta você está |
| `ls` | Lista os arquivos. Com `-a`, mostra os escondidos |
| `cd nome` | Entra em uma pasta. `cd ..` volta |
| `mkdir nome` | Cria uma pasta |
| `cat arquivo` | Mostra o conteúdo |
| `echo "texto" > arquivo` | Cria ou troca o arquivo |
| `echo "texto" >> arquivo` | Acrescenta uma linha no fim |
| `rm arquivo` | Apaga o arquivo |

## As mensagens do Git {idioma}
Neste programa, o Git responde em português. No seu computador, ele pode responder em inglês, conforme o idioma do sistema. As mais comuns:
| Inglês | Português |
| On branch main | No ramo main |
| Changes to be committed | Mudanças a serem submetidas (preparadas) |
| Changes not staged for commit | Mudanças não preparadas |
| Untracked files | Arquivos não monitorados (novos) |
| nothing to commit, working tree clean | nada a submeter, tudo guardado |
| Your branch is ahead of 'origin/main' | Seu ramo está à frente: falta o push |
