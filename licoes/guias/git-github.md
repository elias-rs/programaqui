# GitHub: trabalhar com outras pessoas

## Conta segura {conta}
- Use uma senha longa, que não esteja em outro site.
- Ligue a verificação em duas etapas e guarde os códigos de recuperação.
- Para enviar pelo Git, entre pelo navegador quando ele abrir, ou use uma chave SSH ou um token. A senha da conta não serve.
- Trate o token como senha: ninguém mais pode ver.

O GitHub exige pelo menos 13 anos. Menores devem conversar com um responsável antes de criar a conta.

## README {readme}
O arquivo `README.md` é a capa do projeto. Diga o que é, para quem serve e como usar. Ele usa Markdown:
```
# Título
## Parte menor
- item da lista
**importante**
[texto do link](https://exemplo.com)
```

## Licença {licenca}
Sem licença, ninguém tem permissão clara para usar o projeto. As mais comuns em código aberto:
| Licença | Em resumo |
| MIT | Pode usar para quase tudo, mantendo o aviso com o nome do autor |
| Apache 2.0 | Parecida com a MIT, e trata também de patentes |
| GPL 3.0 | O que for distribuído a partir dela também deve ser aberto |

Leia a licença inteira antes de escolher. Isto é um resumo, e não um conselho jurídico.

## Issues {issue}
Uma issue é uma conversa sobre um erro, uma dúvida ou uma ideia. Para avisar de um erro, diga o que você fez, o que esperava, o que aconteceu e em que versão.

## Fork {fork}
O fork cria, na sua conta, uma cópia do projeto de outra pessoa. O caminho completo:
- Clique em **Fork** na página do projeto.
- Clone a sua cópia.
- Ligue o original: `git remote add upstream ENDEREÇO`
- Para receber novidades: `git pull upstream main`

## Pull request {pull-request}
É o pedido para juntar a sua mudança.
```
git switch -c corrige-soma
git commit -am "Corrige a soma do carrinho"
git push -u origin corrige-soma
```
Depois, no site, clique em **Compare & pull request**, explique a mudança e responda aos comentários.

## Revisão {revisao}
- Fale do código, e não da pessoa.
- Pergunte antes de afirmar.
- Diga também o que ficou bom.

## Publicar uma versão {release}
Crie a etiqueta, envie e abra **Releases** no site. Escolha a etiqueta, escreva as novidades e anexe os arquivos.
```
git tag v1.0.0
git push origin v1.0.0
```

## Página na internet {pages}
O GitHub Pages publica um site de graça. Crie o repositório `usuario.github.io`, envie um `index.html` para o `main` e espere alguns minutos. O endereço será `https://usuario.github.io`.
