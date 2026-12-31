# Como ajudar

Relatos de erro e ideias são bem-vindos nas [issues](https://github.com/elias-rs/programaqui/issues). Conte o sistema, a versão do programa e o que aconteceu.

Para mudar o código:

1. Rode `cargo fmt`, `cargo clippy --workspace --all-targets -- -D warnings` e `cargo test --workspace`.
2. As lições ficam em `licoes/*.txt`, em um formato simples de texto, e as 60 primeiras em `ui/dados/logica.js` e `ui/dados/python.js`. Depois de mudar, rode `node licoes/confere.mjs`: ele executa todos os exemplos e soluções e monta os arquivos que o programa lê. O formato está explicado no começo de `licoes/LEIA.md`.
   As outras linguagens são montadas por `python3 licoes/linguas.py java kt cs swift rs web`, que compila e executa tudo. As lições de `licoes/comum*.txt` são escritas uma vez, em um Python simples com tipos, e `licoes/traduz.py` traduz cada uma para as seis linguagens.
3. Os guias em português ficam em `licoes/guias`. Para montar, rode `python3 licoes/guias.py` (precisa do pacote `pygments`).
4. Cada tela é um arquivo em `ui/telas`. O que elas têm em comum fica em `ui/nucleo`: o editor, o terminal, as janelas (`janela.js`) e o Git de treino (`git.js`).
5. Com um servidor local simples na pasta `ui`, as telas abrem no navegador com perfis de mentira, só na memória. É útil para ajustar o visual.

Não aceitamos coleta de dados, propaganda nem recurso que dependa de internet. Personagens, textos e imagens precisam ser originais ou de uso livre.

**Ícones das linguagens:** são desenhos próprios, não os logotipos oficiais. Para usar outro arquivo, coloque-o em `ui/capas` e acrescente `arq: 'capas/nome.svg'` à linguagem em `ui/nucleo/temas.js`. Antes, confira as regras de uso da marca.
