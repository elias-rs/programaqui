# Como ajudar

Relatos de erro e ideias são bem-vindos nas [issues](https://github.com/elias-rs/programaqui/issues). Conte o sistema, a versão do programa e o que aconteceu.

Para mudar o código:

1. Rode `cargo fmt`, `cargo clippy --workspace --all-targets -- -D warnings` e `cargo test --workspace`.
2. As lições ficam em `ui/dados/logica.js` e `ui/dados/python.js`. Dá para criar ou ajustar lições sem mexer em Rust. As atividades ficam em `ui/nucleo/atividades.js`.
3. Cada tela é um par de arquivos em `ui/telas`: o `.html` é o desenho e o `.js` é o comportamento. O motor das telas é nosso e está em `ui/nucleo/motor.js`.
4. Com um servidor local simples na pasta `ui`, as telas abrem no navegador com perfis de mentira, só na memória. É útil para ajustar o visual.

Não aceitamos coleta de dados, propaganda nem recurso que dependa de internet. Personagens, textos e imagens precisam ser originais ou de uso livre.

**Ícones das linguagens:** são desenhos próprios, não os logotipos oficiais. Para usar outro arquivo, coloque-o em `ui/capas` e acrescente `arq: 'capas/nome.svg'` à linguagem em `ui/nucleo/temas.js`. Antes, confira as regras de uso da marca.
