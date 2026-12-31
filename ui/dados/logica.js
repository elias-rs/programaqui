// As 40 lições de Lógica. Cada uma: título, objetivo, aula (fala + cena) e atividades.
// Cenas: passos, maquina, luz, codigo, fluxo, robo. Atividades: ordem, quiz, sep, erro, lac, mesa, robo.
// Nas perguntas, a primeira opção é a certa: o programa embaralha na hora de mostrar.
export const LOGICA = [
  // ===== Pensar em passos
  ['O que é programar', 'Entender o que um programa faz', [
    ['Programar é escrever ordens para o computador. Ele segue uma por uma, sem adivinhar nada.', ['passos', ['Abrir a porta', 'Acender a luz', 'Entrar na sala']]],
    ['Você já faz isso quando ensina um caminho ou uma receita. A diferença é que o computador precisa de cada detalhe.', ['maquina', 'Suas ordens', 'O computador segue', 'O resultado']]
  ], [
    ['quiz', 'O que é um programa?', ['Uma lista de ordens que o computador segue', 'Um computador muito rápido', 'Uma tela com botões'], 'O programa são as ordens. O computador só obedece a elas.'],
    ['quiz', 'Você esqueceu de mandar acender a luz. O que o computador faz?', ['Segue sem acender a luz', 'Percebe e acende sozinho', 'Pergunta se você esqueceu'], 'O computador não adivinha. Ele faz só o que está escrito.'],
    ['ordem', 'Coloque as ordens para escovar os dentes na sequência certa.', ['Pegar a escova', 'Colocar a pasta na escova', 'Escovar os dentes', 'Enxaguar a boca']]
  ]],
  ['Dar ordens ao computador', 'Usar ordens claras e exatas', [
    ['Ande um pouco é uma ordem ruim: quanto é um pouco? Ande dois passos para a direita é uma ordem boa.', ['robo', ['r.x'], 'dd']],
    ['O robô entende quatro ordens: direita, esquerda, cima e baixo. Cada ordem vale uma casa.', ['robo', ['r..', '..x'], 'ddb']]
  ], [
    ['robo', 'Leve o robô até a bandeira.', ['r..x'], 3],
    ['robo', 'Agora ele precisa descer também.', ['r..', '...', '..x'], 4],
    ['sep', 'Quais ordens são exatas e quais deixam dúvida?', ['Exata', 'Deixa dúvida'], [['Ande 3 casas para cima', 0], ['Ande mais um pouco', 1], ['Espere 5 segundos', 0], ['Volte logo', 1], ['Some 2 e 4', 0]]]
  ]],
  ['Passos em ordem', 'Ver que a ordem muda o resultado', [
    ['As ordens acontecem de cima para baixo. A segunda só começa quando a primeira termina.', ['passos', ['Pegar o copo', 'Encher de água', 'Beber']]],
    ['Se a ordem muda, o resultado muda. Beber antes de encher o copo não mata a sede de ninguém.', ['passos', ['Pegar o copo', 'Beber', 'Encher de água'], 1]]
  ], [
    ['ordem', 'Prepare um pão com manteiga.', ['Pegar o pão', 'Cortar o pão ao meio', 'Passar a manteiga', 'Fechar o pão', 'Comer']],
    ['ordem', 'Envie uma carta.', ['Escrever a carta', 'Colocar no envelope', 'Fechar o envelope', 'Colar o selo', 'Levar ao correio']],
    ['robo', 'Pegue a estrela antes de chegar à bandeira.', ['r.*', '..x'], 3]
  ]],
  ['Trocar dois passos', 'Descobrir quando a troca faz diferença', [
    ['Alguns passos podem trocar de lugar sem problema. Tanto faz calçar primeiro o pé direito ou o esquerdo.', ['passos', ['Calçar o pé direito', 'Calçar o pé esquerdo', 'Amarrar os cadarços']]],
    ['Outros não podem. A meia vem antes do sapato, porque o sapato cobre a meia.', ['passos', ['Calçar o sapato', 'Calçar a meia'], 1]]
  ], [
    ['sep', 'A ordem importa?', ['Importa', 'Tanto faz'], [['Meia e depois sapato', 0], ['Colocar sal e colocar pimenta', 1], ['Abrir a porta e depois passar', 0], ['Guardar o lápis e guardar a borracha', 1], ['Ligar o forno e depois assar', 0]]],
    ['quiz', 'Dois passos podem trocar de lugar quando...', ['um não depende do outro', 'os dois são curtos', 'os dois são difíceis'], 'Se um passo precisa do resultado do outro, a ordem é fixa.'],
    ['ordem', 'Lave a louça.', ['Colocar detergente na esponja', 'Esfregar o prato', 'Enxaguar o prato', 'Secar o prato', 'Guardar o prato no armário']]
  ]],
  ['Achar o passo que falta', 'Completar uma sequência', [
    ['Quando um passo falta, o plano quebra. Leia do começo e imagine cada ordem acontecendo.', ['passos', ['Pegar o ovo', 'Fritar o ovo', 'Servir'], 1]],
    ['Aqui faltou quebrar o ovo e acender o fogo. Quem lê com calma encontra o buraco.', ['passos', ['Pegar o ovo', 'Acender o fogo', 'Quebrar o ovo na frigideira', 'Fritar o ovo', 'Servir']]]
  ], [
    ['quiz', 'Ligar o chuveiro, passar sabonete, ____, secar o corpo. O que falta?', ['Enxaguar o corpo', 'Vestir a roupa', 'Passar sabonete de novo'], 'Sem enxaguar, a pessoa se seca com sabonete no corpo.'],
    ['quiz', 'Pegar o celular, ____, falar, desligar. O que falta?', ['Ligar para o número', 'Carregar a bateria', 'Guardar o celular'], 'Antes de falar, é preciso fazer a ligação.'],
    ['lac', 'Complete o plano para tirar dinheiro no caixa.', 'inserir o cartão\n___\nescolher o valor\n___\nguardar o cartão', ['digitar a senha', 'pegar o dinheiro'], ['ir embora']]
  ]],
  ['Uma receita que funciona sempre', 'Conhecer a palavra algoritmo', [
    ['Uma sequência de passos que resolve um problema tem nome: algoritmo. Receita de bolo é um algoritmo.', ['passos', ['Misturar os ingredientes', 'Untar a forma', 'Assar por 40 minutos', 'Desenformar']]],
    ['Um bom algoritmo tem começo, tem fim e funciona para qualquer pessoa que siga os passos.', ['fluxo', [['ini', 'Começo'], ['acao', 'Passos claros'], ['fim', 'Fim']]]]
  ], [
    ['quiz', 'O que é um algoritmo?', ['Uma sequência de passos que resolve um problema', 'Um tipo de computador', 'Um erro no programa'], 'Todo programa é feito de algoritmos.'],
    ['sep', 'É um algoritmo?', ['É', 'Não é'], [['Passos para trocar um pneu', 0], ['A cor azul', 1], ['Instruções para montar um móvel', 0], ['Um dia bonito', 1], ['Regras para somar dois números', 0]]],
    ['robo', 'Escreva o algoritmo que leva o robô à bandeira. Cuidado com a parede.', ['r#x', '...'], 4]
  ]],
  ['Entrada, trabalho e saída', 'Separar as três partes de um programa', [
    ['Quase todo programa recebe algo, trabalha com isso e devolve um resultado.', ['maquina', 'Laranjas', 'Espremer', 'Suco']],
    ['Na calculadora, a entrada são os números, o trabalho é a conta e a saída é a resposta.', ['maquina', '7 e 5', 'Somar', '12']]
  ], [
    ['sep', 'Em um caixa de mercado, o que é cada coisa?', ['Entrada', 'Trabalho', 'Saída'], [['Os preços dos produtos', 0], ['Somar os preços', 1], ['O total na tela', 2], ['O dinheiro entregue', 0], ['Calcular o troco', 1], ['O valor do troco', 2]]],
    ['quiz', 'Um programa recebe uma foto e a mostra em preto e branco. Qual é a entrada?', ['A foto colorida', 'A foto em preto e branco', 'O botão de fechar'], 'Entrada é o que o programa recebe para trabalhar.'],
    ['quiz', 'Entrada 4, trabalho dobrar. Qual é a saída?', ['8', '4', '6'], 'Dobrar é multiplicar por dois: 4 vezes 2 dá 8.']
  ]],
  ['Prever o resultado', 'Ler as ordens e dizer o que acontece', [
    ['Quem programa lê as ordens e imagina o resultado antes de executar. É como ver o filme na cabeça.', ['robo', ['r...', '...x'], 'dbdd']],
    ['Leia uma linha de cada vez e anote o que mudou. Não pule nenhuma.', ['codigo', ['mostre "Bom dia"', 'mostre "Ana"', 'mostre "Vamos lá"'], [[0, {}, 'Bom dia'], [1, {}, 'Ana'], [2, {}, 'Vamos lá']]]]
  ], [
    ['quiz', 'O que aparece na tela?', ['Um, Dois, Três', 'Três, Dois, Um', 'Só Três'], 'As linhas acontecem de cima para baixo.', ['codigo', ['mostre "Um"', 'mostre "Dois"', 'mostre "Três"'], []]],
    ['quiz', 'O robô anda: direita, direita, baixo. Onde ele para?', ['Duas casas à direita e uma abaixo', 'Uma casa à direita e duas abaixo', 'No mesmo lugar'], 'Conte cada ordem: duas para a direita e uma para baixo.', ['robo', ['r...', '....'], '']],
    ['quiz', 'O que aparece por último?', ['Tchau', 'Oi', 'Nada'], 'A última linha executada é a última que aparece.', ['codigo', ['mostre "Oi"', 'mostre "Tudo bem?"', 'mostre "Tchau"'], []]]
  ]],
  ['Encontrar o erro na lista', 'Depurar um plano', [
    ['Erro em programa tem apelido: bug. Procurar e corrigir se chama depurar. Todo mundo que programa faz isso todo dia.', ['passos', ['Colocar água na panela', 'Tirar o macarrão', 'Colocar o macarrão', 'Esperar 8 minutos'], 1]],
    ['Siga o plano passo a passo até achar a primeira linha que não faz sentido. É ali que está o bug.', ['robo', ['r.x', '...'], 'db']]
  ], [
    ['erro', 'Clique no passo que está errado ou fora do lugar.', ['Abrir a geladeira', 'Pegar o leite', 'Beber o leite do copo', 'Colocar o leite no copo', 'Guardar o leite'], 2, 'Ele bebe antes de colocar o leite no copo.'],
    ['erro', 'Para sair de casa, qual linha atrapalha?', ['Pegar a chave', 'Trancar a porta', 'Abrir a porta', 'Sair', 'Fechar a porta'], 1, 'Trancar a porta antes de sair impede a saída.'],
    ['quiz', 'O que quer dizer depurar?', ['Procurar e corrigir erros', 'Apagar o programa', 'Deixar o programa bonito'], 'Depurar é achar o bug e consertar.']
  ]],
  ['Desafio: caminho até a padaria', 'Juntar tudo em um plano', [
    ['Hora do desafio. O robô vai buscar pão: ele precisa pegar a estrela e chegar à bandeira.', ['robo', ['r.#.', '..*x'], 'bddd']],
    ['Planeje o caminho com os olhos antes de clicar. Se errar, limpe e tente outro.', ['passos', ['Olhar o mapa', 'Escolher o caminho', 'Dar as ordens', 'Executar e conferir']]]
  ], [
    ['robo', 'Pegue a estrela e chegue à bandeira.', ['r.#x', '..#.', '.*..'], 7],
    ['robo', 'O caminho agora tem mais curvas.', ['r#...', '..#*.', '#...x'], 8],
    ['ordem', 'Organize a ida à padaria.', ['Pegar o dinheiro', 'Sair de casa', 'Andar até a padaria', 'Pedir o pão', 'Pagar o pão', 'Voltar para casa']]
  ]],
  // ===== Decidir e repetir
  ['Verdadeiro ou falso', 'Fazer perguntas com resposta exata', [
    ['O computador decide com perguntas que só têm duas respostas: verdadeiro ou falso.', ['luz', 'um']],
    ['Cinco é maior que três: verdadeiro. Dois é igual a sete: falso. Não existe talvez.', ['codigo', ['5 > 3', '2 == 7', '4 < 10'], [[0, {}, 'verdadeiro'], [1, {}, 'falso'], [2, {}, 'verdadeiro']]]]
  ], [
    ['sep', 'Cada frase é verdadeira ou falsa?', ['Verdadeira', 'Falsa'], [['8 é maior que 5', 0], ['10 é menor que 2', 1], ['3 + 3 é igual a 6', 0], ['7 é igual a 9', 1], ['1 é menor que 100', 0]]],
    ['quiz', 'Qual pergunta o computador consegue responder com verdadeiro ou falso?', ['A idade é maior que 17?', 'Que filme é melhor?', 'Como vai você?'], 'A resposta precisa ser exata, sem opinião.'],
    ['quiz', 'Se a temperatura é 30, a frase “temperatura é maior que 30” é...', ['falsa', 'verdadeira', 'as duas coisas'], '30 não é maior que 30. São iguais.']
  ]],
  ['Se acontecer, então', 'Executar um passo só em certos casos', [
    ['Às vezes um passo só vale em certos casos. Se estiver chovendo, pegue o guarda-chuva.', ['fluxo', [['ini', 'Sair de casa'], ['dec', 'Está chovendo?', 'Pegar o guarda-chuva', ''], ['fim', 'Andar']]]],
    ['A palavra se faz a pergunta. O que está recuado embaixo só acontece quando a resposta é verdadeira.', ['codigo', ['chuva = verdadeiro', 'se chuva:', '    pegue o guarda-chuva', 'saia'], [[0, { chuva: 'verdadeiro' }], [1, { chuva: 'verdadeiro' }], [2, { chuva: 'verdadeiro' }], [3, { chuva: 'verdadeiro' }]]]]
  ], [
    ['quiz', 'A idade é 15. O que aparece?', ['Só “Fim”', '“Pode dirigir” e “Fim”', 'Nada'], 'A linha recuada só acontece com idade maior que 17. “Fim” está fora do se.', ['codigo', ['se idade > 17:', '    mostre "Pode dirigir"', 'mostre "Fim"'], []]],
    ['quiz', 'E com idade 20?', ['“Pode dirigir” e “Fim”', 'Só “Pode dirigir”', 'Só “Fim”'], 'A condição é verdadeira, então as duas linhas acontecem.', ['codigo', ['se idade > 17:', '    mostre "Pode dirigir"', 'mostre "Fim"'], []]],
    ['lac', 'Complete: a luz só acende quando está escuro.', 'se ___:\n    ___', ['está escuro', 'acenda a luz'], ['está claro', 'apague a luz']]
  ]],
  ['Se não, faça outra coisa', 'Escolher entre dois caminhos', [
    ['Com senão, o programa sempre faz uma das duas coisas. Nunca as duas, nunca nenhuma.', ['fluxo', [['ini', 'Ver a nota'], ['dec', 'Nota 6 ou mais?', 'Aprovado', 'Recuperação'], ['fim', 'Próximo aluno']]]],
    ['Se a condição é falsa, o programa pula para o senão.', ['codigo', ['nota = 5', 'se nota >= 6:', '    mostre "Aprovado"', 'senão:', '    mostre "Recuperação"'], [[0, { nota: 5 }], [1, { nota: 5 }], [3, { nota: 5 }], [4, { nota: 5 }, 'Recuperação']]]]
  ], [
    ['quiz', 'A nota é 6. O que aparece?', ['Aprovado', 'Recuperação', 'Os dois'], '6 é maior ou igual a 6, então a condição é verdadeira.', ['codigo', ['se nota >= 6:', '    mostre "Aprovado"', 'senão:', '    mostre "Recuperação"'], []]],
    ['lac', 'Meia-entrada para quem tem menos de 12 anos.', 'se idade ___ 12:\n    mostre "Meia-entrada"\n___:\n    mostre "Inteira"', ['<', 'senão'], ['>', 'se']],
    ['quiz', 'Em um se com senão, quantos caminhos acontecem de cada vez?', ['Exatamente um', 'Os dois', 'Às vezes nenhum'], 'Ou a condição vale, ou não vale.']
  ]],
  ['Duas condições juntas: e', 'Exigir que tudo seja verdade', [
    ['Com e, as duas condições precisam ser verdadeiras. Basta uma falhar e o resultado é falso.', ['luz', 'e']],
    ['Para entrar no cinema você precisa ter ingresso e ter chegado na hora.', ['fluxo', [['ini', 'Chegar ao cinema'], ['dec', 'Tem ingresso e está na hora?', 'Entrar', 'Esperar'], ['fim', 'Fim']]]]
  ], [
    ['sep', 'Pode andar no brinquedo quem tem mais de 1,40 m e tem bilhete.', ['Pode', 'Não pode'], [['1,50 m, com bilhete', 0], ['1,50 m, sem bilhete', 1], ['1,20 m, com bilhete', 1], ['1,60 m, com bilhete', 0], ['1,30 m, sem bilhete', 1]]],
    ['quiz', 'verdadeiro e falso resulta em...', ['falso', 'verdadeiro', 'erro'], 'Com e, uma só falsa já deixa tudo falso.'],
    ['quiz', 'Qual frase usa e do jeito certo para “entre 10 e 20”?', ['n >= 10 e n <= 20', 'n >= 10 e n >= 20', 'n <= 10 e n >= 20'], 'O número precisa ser pelo menos 10 e, ao mesmo tempo, no máximo 20.']
  ]],
  ['Uma ou outra: ou', 'Aceitar mais de uma possibilidade', [
    ['Com ou, basta uma condição ser verdadeira. Só dá falso quando as duas são falsas.', ['luz', 'ou']],
    ['Paga meia-entrada quem é estudante ou tem mais de sessenta anos. Quem é as duas coisas também paga meia.', ['fluxo', [['ini', 'Comprar ingresso'], ['dec', 'Estudante ou mais de 60?', 'Meia', 'Inteira'], ['fim', 'Fim']]]]
  ], [
    ['sep', 'A loja abre no sábado ou em feriado.', ['Abre', 'Fecha'], [['Sábado comum', 0], ['Terça comum', 1], ['Terça de feriado', 0], ['Sábado de feriado', 0], ['Domingo comum', 1]]],
    ['quiz', 'falso ou verdadeiro resulta em...', ['verdadeiro', 'falso', 'erro'], 'Com ou, uma verdadeira já basta.'],
    ['lac', 'Fique em casa se estiver chovendo ou se estiver com febre. Saia só se as duas forem falsas.', 'se chuva ___ febre:\n    fique em casa\n___:\n    saia', ['ou', 'senão'], ['e', 'repita']]
  ]],
  ['O contrário: não', 'Inverter uma condição', [
    ['A palavra não inverte a resposta. O contrário de verdadeiro é falso, e o contrário de falso é verdadeiro.', ['luz', 'nao']],
    ['Se a porta não está aberta, abra. Ficou mais fácil do que escrever o caso contrário inteiro.', ['codigo', ['aberta = falso', 'se não aberta:', '    abra a porta', 'entre'], [[0, { aberta: 'falso' }], [1, { aberta: 'falso' }], [2, { aberta: 'falso' }], [3, { aberta: 'falso' }]]]]
  ], [
    ['quiz', 'não verdadeiro resulta em...', ['falso', 'verdadeiro', 'nada'], 'O não troca verdadeiro por falso.'],
    ['quiz', 'Qual é o contrário de “n é maior que 10”?', ['n é menor ou igual a 10', 'n é menor que 10', 'n é igual a 10'], 'Cuidado com o próprio 10: ele não é maior que 10, então entra no contrário.'],
    ['sep', 'Com cansado = falso, o que dá cada frase?', ['Verdadeiro', 'Falso'], [['não cansado', 0], ['cansado', 1], ['cansado ou não cansado', 0], ['cansado e não cansado', 1]]]
  ]],
  ['Repetir um número de vezes', 'Usar repetição em vez de copiar', [
    ['Em vez de escrever a mesma ordem cinco vezes, diga ao computador quantas vezes repetir.', ['robo', ['r....x'], '5(d)']],
    ['O que está dentro da repetição acontece em cada volta. O que está fora acontece uma vez só.', ['codigo', ['repita 3 vezes:', '    bata palma', 'faça uma reverência'], [[0, { volta: 1 }], [1, { volta: 1 }, 'palma'], [0, { volta: 2 }], [1, { volta: 2 }, 'palma'], [0, { volta: 3 }], [1, { volta: 3 }, 'palma'], [2, { volta: 3 }, 'reverência']]]]
  ], [
    ['robo', 'Chegue à bandeira usando no máximo 2 blocos.', ['r.....x'], 2, 1],
    ['robo', 'A escada pede uma repetição com duas ordens dentro. Use no máximo 3 blocos.', ['r...', '#...', '##..', '###x'], 3, 1],
    ['quiz', 'Quantas vezes aparece “Oi”?', ['4', '1', '5'], 'O “Oi” está dentro da repetição. O “Fim” aparece uma vez.', ['codigo', ['repita 4 vezes:', '    mostre "Oi"', 'mostre "Fim"'], []]]
  ]],
  ['Repetir até dar certo', 'Repetir enquanto uma condição vale', [
    ['Nem sempre sabemos quantas vezes repetir. Enquanto a senha estiver errada, pergunte de novo.', ['fluxo', [['ini', 'Começo'], ['rep', 'Senha certa?', 'Perguntar a senha'], ['fim', 'Entrar']]]],
    ['O computador confere a condição antes de cada volta. Quando ela fica falsa, ele segue em frente.', ['codigo', ['água = 0', 'enquanto água < 3:', '    água = água + 1', 'feche a torneira'], [[0, { 'água': 0 }], [1, { 'água': 0 }], [2, { 'água': 1 }], [1, { 'água': 1 }], [2, { 'água': 2 }], [1, { 'água': 2 }], [2, { 'água': 3 }], [1, { 'água': 3 }], [3, { 'água': 3 }]]]]
  ], [
    ['sep', 'Qual repetição combina com cada caso?', ['Número certo de vezes', 'Enquanto a condição valer'], [['Dar 10 pulos', 0], ['Mexer até o açúcar sumir', 1], ['Imprimir 30 provas', 0], ['Procurar a chave até achar', 1], ['Encher o balde até a borda', 1]]],
    ['quiz', 'Depois da repetição, quanto vale n?', ['3', '2', '4'], 'Quando n chega a 3, a condição n < 3 fica falsa e a repetição para.', ['codigo', ['n = 0', 'enquanto n < 3:', '    n = n + 1'], []]],
    ['lac', 'Continue mexendo enquanto a sopa estiver fria.', 'enquanto ___:\n    ___\nsirva a sopa', ['a sopa está fria', 'mexa a sopa'], ['a sopa está quente', 'sirva a sopa']]
  ]],
  ['Parar na hora certa', 'Evitar a repetição sem fim', [
    ['Se nada muda dentro da repetição, a condição vale para sempre e o programa nunca termina.', ['codigo', ['n = 1', 'enquanto n < 5:', '    mostre n'], [[0, { n: 1 }], [1, { n: 1 }], [2, { n: 1 }, '1'], [1, { n: 1 }], [2, { n: 1 }, '1'], [1, { n: 1 }], [2, { n: 1 }, '1']]]],
    ['Toda repetição precisa de algo que a aproxime do fim. Aqui, somar um resolve.', ['codigo', ['n = 1', 'enquanto n < 4:', '    mostre n', '    n = n + 1'], [[0, { n: 1 }], [1, { n: 1 }], [2, { n: 1 }, '1'], [3, { n: 2 }], [1, { n: 2 }], [2, { n: 2 }, '2'], [3, { n: 3 }], [1, { n: 3 }], [2, { n: 3 }, '3'], [3, { n: 4 }], [1, { n: 4 }]]]]
  ], [
    ['sep', 'A repetição termina?', ['Termina', 'Nunca termina'], [['Enquanto n < 10, some 1 em n', 0], ['Enquanto n < 10, mostre n', 1], ['Enquanto n > 0, tire 1 de n', 0], ['Enquanto n > 0, some 1 em n', 1], ['Repita 100 vezes', 0]]],
    ['erro', 'Esta contagem deveria ir de 5 até 1 e parar. Clique na linha com o bug.', ['n = 5', 'enquanto n > 0:', '    mostre n', '    n = n + 1', 'mostre "Fim"'], 3, 'n cresce em vez de diminuir. O certo é n = n - 1.'],
    ['robo', 'Pegue as três estrelas com no máximo 3 blocos.', ['r*.*.*x'], 3, 1]
  ]],
  ['Desafio: o semáforo', 'Decidir e repetir no mesmo plano', [
    ['O semáforo decide e repete o dia inteiro: verde, amarelo, vermelho e de novo verde.', ['codigo', ['repita para sempre:', '    acenda o verde', '    acenda o amarelo', '    acenda o vermelho'], [[0, {}], [1, { luz: 'verde' }], [2, { luz: 'amarelo' }], [3, { luz: 'vermelho' }], [0, { luz: 'vermelho' }], [1, { luz: 'verde' }]]]],
    ['O motorista também decide: se a luz está verde, siga. Senão, pare.', ['fluxo', [['ini', 'Chegar ao cruzamento'], ['dec', 'Luz verde?', 'Seguir', 'Parar'], ['fim', 'Olhar de novo']]]]
  ], [
    ['lac', 'Complete a regra do motorista.', 'se luz ___ verde:\n    siga\n___:\n    pare', ['é igual a', 'senão'], ['é diferente de', 'enquanto']],
    ['ordem', 'Coloque uma volta do semáforo na ordem.', ['Acender o verde', 'Esperar 30 segundos', 'Apagar o verde e acender o amarelo', 'Esperar 3 segundos', 'Apagar o amarelo e acender o vermelho']],
    ['robo', 'Dê a volta no quarteirão com no máximo 6 blocos.', ['r...', '.##.', 'x..*'], 6, 1]
  ]],
  // ===== Dados e quadros
  ['Coisas que mudam: variáveis', 'Guardar um valor com nome', [
    ['Uma variável é uma caixa com nome. Dentro dela fica um valor que pode mudar.', ['codigo', ['pontos = 0', 'pontos = 10', 'pontos = 25'], [[0, { pontos: 0 }], [1, { pontos: 10 }], [2, { pontos: 25 }]]]],
    ['O sinal de igual aqui quer dizer guarde. O valor da direita vai para a caixa da esquerda, e o antigo some.', ['maquina', '25', 'Guardar em pontos', 'pontos vale 25']]
  ], [
    ['mesa', 'Siga as linhas e escreva quanto vale a variável depois de cada uma.', ['vidas = 3', 'vidas = 2', 'vidas = 5'], [0, 1, 2], ['vidas']],
    ['quiz', 'Depois destas linhas, quanto vale nota?', ['9', '7', '16'], 'O 9 entrou na caixa e o 7 foi embora. Guardar não soma.', ['codigo', ['nota = 7', 'nota = 9'], []]],
    ['sep', 'No jogo de futebol, o que muda durante a partida?', ['Muda', 'Não muda'], [['O placar', 0], ['O nome do time', 1], ['O tempo de jogo', 0], ['O tamanho da trave', 1], ['O número de faltas', 0]]]
  ]],
  ['Dar bons nomes', 'Escolher nomes que explicam', [
    ['Um nome bom diz o que está guardado. x não conta nada. preço do pão conta tudo.', ['codigo', ['x = 12', 'preco_do_pao = 12'], [[0, { x: 12 }], [1, { x: 12, preco_do_pao: 12 }]]]],
    ['Em programas, o nome não tem espaço e não começa com número. Use o traço baixo para separar as palavras.', ['passos', ['idade_da_ana', 'total_da_compra', 'nome_do_time']]]
  ], [
    ['sep', 'Esse nome de variável funciona?', ['Funciona', 'Não funciona'], [['idade', 0], ['2nota', 1], ['nome_completo', 0], ['meu nome', 1], ['total3', 0]]],
    ['quiz', 'Qual é o melhor nome para guardar quantos alunos vieram à aula?', ['alunos_presentes', 'a', 'coisa1'], 'Quem lê o programa entende na hora.'],
    ['quiz', 'A variável guarda a temperatura de hoje. Qual nome ajuda mais?', ['temperatura_hoje', 'numero', 't1x'], 'Um nome claro evita um comentário explicando.']
  ]],
  ['Números e palavras', 'Reconhecer os tipos de valor', [
    ['O computador trata números e textos de jeitos diferentes. Texto fica entre aspas.', ['codigo', ['idade = 12', 'nome = "Rui"'], [[0, { idade: 12 }], [1, { idade: 12, nome: '"Rui"' }]]]],
    ['Dois mais dois dá quatro. Mas texto dois mais texto dois dá vinte e dois: os textos só se juntam.', ['codigo', ['2 + 2', '"2" + "2"'], [[0, {}, '4'], [1, {}, '22']]]]
  ], [
    ['sep', 'É número ou texto?', ['Número', 'Texto'], [['42', 0], ['"42"', 1], ['"Olá"', 1], ['3.5', 0], ['"rua 7"', 1]]],
    ['quiz', '"5" + "1" resulta em...', ['51', '6', '15'], 'Com aspas são textos, e textos se juntam na ordem.'],
    ['quiz', 'O número do telefone deve ser guardado como...', ['texto, porque não fazemos conta com ele', 'número, porque só tem algarismos', 'tanto faz'], 'Como número, o zero do começo sumiria. Se não há conta, guarde como texto.']
  ]],
  ['Guardar e trocar valores', 'Usar uma variável dentro da conta', [
    ['Uma variável pode aparecer dos dois lados. Primeiro o computador faz a conta da direita, depois guarda.', ['codigo', ['pontos = 10', 'pontos = pontos + 5'], [[0, { pontos: 10 }], [1, { pontos: 15 }]]]],
    ['Uma variável também pode receber o valor de outra. As duas continuam existindo, cada uma na sua caixa.', ['codigo', ['a = 4', 'b = a', 'a = 9'], [[0, { a: 4 }], [1, { a: 4, b: 4 }], [2, { a: 9, b: 4 }]]]]
  ], [
    ['mesa', 'Preencha o valor depois de cada linha.', ['saldo = 50', 'saldo = saldo - 20', 'saldo = saldo + 5'], [0, 1, 2], ['saldo']],
    ['mesa', 'Agora com duas variáveis.', ['a = 2', 'b = a + 3', 'a = b * 2'], [1, 2], ['a', 'b']],
    ['quiz', 'Quanto vale b no fim?', ['4', '9', '13'], 'b recebeu 4 e ficou com 4. Mudar a depois não mexe em b.', ['codigo', ['a = 4', 'b = a', 'a = 9'], []]]
  ]],
  ['Trocar dois valores de lugar', 'Usar uma variável de apoio', [
    ['Quer trocar o suco e a água de copo? Você precisa de um terceiro copo vazio.', ['codigo', ['a = "suco"', 'b = "água"', 'apoio = a', 'a = b', 'b = apoio'], [[0, { a: 'suco' }], [1, { a: 'suco', b: 'água' }], [2, { a: 'suco', b: 'água', apoio: 'suco' }], [3, { a: 'água', b: 'água', apoio: 'suco' }], [4, { a: 'água', b: 'suco', apoio: 'suco' }]]]],
    ['Sem o apoio, o primeiro valor se perde logo na primeira linha.', ['codigo', ['a = 1', 'b = 2', 'a = b', 'b = a'], [[0, { a: 1 }], [1, { a: 1, b: 2 }], [2, { a: 2, b: 2 }], [3, { a: 2, b: 2 }]]]]
  ], [
    ['ordem', 'a vale 1 e b vale 2. Coloque as linhas na ordem que troca os dois.', ['apoio = a', 'a = b', 'b = apoio']],
    ['mesa', 'Siga a troca.', ['a = 7', 'b = 3', 'apoio = a', 'a = b', 'b = apoio'], [2, 3, 4], ['a', 'b', 'apoio']],
    ['quiz', 'Por que o apoio é necessário?', ['Para não perder o primeiro valor', 'Para o programa ficar mais rápido', 'Porque duas variáveis não podem ser iguais'], 'Assim que a recebe b, o valor antigo de a some, a menos que esteja guardado.']
  ]],
  ['Contar', 'Fazer um contador', [
    ['Um contador começa em zero e soma um a cada vez que algo acontece.', ['codigo', ['gols = 0', 'gols = gols + 1', 'gols = gols + 1'], [[0, { gols: 0 }], [1, { gols: 1 }], [2, { gols: 2 }]]]],
    ['Dentro da repetição, o contador só soma quando a condição vale. Assim contamos só o que interessa.', ['codigo', ['altos = 0', 'para cada aluno:', '    se altura > 170:', '        altos = altos + 1'], [[0, { altos: 0 }], [1, { altos: 0, altura: 165 }], [2, { altos: 0, altura: 165 }], [1, { altos: 0, altura: 180 }], [2, { altos: 0, altura: 180 }], [3, { altos: 1, altura: 180 }]]]]
  ], [
    ['lac', 'Complete o contador de visitas.', 'visitas = ___\npara cada pessoa que entrar:\n    visitas = visitas ___', ['0', '+ 1'], ['1', '+ visitas']],
    ['quiz', 'As notas são 4, 7, 9 e 5. Quantas vezes o contador soma?', ['2', '4', '3'], 'Só 7 e 9 são pelo menos 6.', ['codigo', ['aprovados = 0', 'para cada nota:', '    se nota >= 6:', '        aprovados = aprovados + 1'], []]],
    ['erro', 'O contador sempre termina em 1. Clique na linha que causa isso.', ['repita 5 vezes:', '    total = 0', '    total = total + 1', 'mostre total'], 1, 'O contador volta a zero em cada volta. Ele deve ser criado antes da repetição.']
  ]],
  ['Somar aos poucos', 'Fazer um acumulador', [
    ['Para somar uma lista, guarde o total e vá acrescentando um valor de cada vez.', ['codigo', ['total = 0', 'total = total + 4', 'total = total + 10', 'total = total + 6'], [[0, { total: 0 }], [1, { total: 4 }], [2, { total: 14 }], [3, { total: 20 }]]]],
    ['O contador soma sempre um. O acumulador soma o valor da vez.', ['codigo', ['total = 0', 'para cada preço:', '    total = total + preço'], [[0, { total: 0 }], [1, { total: 0, 'preço': 5 }], [2, { total: 5, 'preço': 5 }], [1, { total: 5, 'preço': 8 }], [2, { total: 13, 'preço': 8 }]]]]
  ], [
    ['mesa', 'Some a compra aos poucos.', ['total = 0', 'total = total + 12', 'total = total + 8', 'total = total + 25'], [0, 1, 2, 3], ['total']],
    ['sep', 'Contador ou acumulador?', ['Contador', 'Acumulador'], [['Quantas pessoas vieram', 0], ['Soma dos preços', 1], ['Quantos gols', 0], ['Total de quilômetros da semana', 1], ['Quantas respostas certas', 0]]],
    ['quiz', 'Os valores são 3, 3 e 4. Quanto vale total no fim?', ['10', '3', '4'], '0 + 3 + 3 + 4 dá 10.', ['codigo', ['total = 0', 'para cada valor:', '    total = total + valor'], []]]
  ]],
  ['O maior de três', 'Guardar o melhor até agora', [
    ['Para achar o maior, guarde o primeiro como maior até agora. Depois compare com cada um dos outros.', ['codigo', ['maior = 5', 'se 9 > maior:', '    maior = 9', 'se 7 > maior:', '    maior = 7'], [[0, { maior: 5 }], [1, { maior: 5 }], [2, { maior: 9 }], [3, { maior: 9 }]]]],
    ['O mesmo plano serve para três números ou para um milhão. É assim que o computador acha o recorde.', ['fluxo', [['ini', 'Guardar o primeiro'], ['dec', 'O próximo é maior?', 'Guardar o próximo', 'Manter'], ['fim', 'Mostrar o maior']]]]
  ], [
    ['ordem', 'Monte o plano para achar o maior de três números.', ['Guardar o primeiro número em maior', 'Se o segundo for maior, guardar o segundo', 'Se o terceiro for maior, guardar o terceiro', 'Mostrar maior']],
    ['quiz', 'Os números são 4, 9 e 2. Quantas vezes maior muda depois de guardar o 4?', ['1', '2', '0'], 'Muda quando chega o 9. O 2 não ganha do 9.'],
    ['lac', 'E para achar o menor?', 'menor = primeiro\nse segundo ___ menor:\n    menor = ___', ['<', 'segundo'], ['>', 'primeiro']]
  ]],
  ['Seguir o programa no papel', 'Fazer um teste de mesa', [
    ['Teste de mesa é executar o programa com lápis e papel, anotando cada variável depois de cada linha.', ['codigo', ['a = 3', 'b = 4', 'c = a + b', 'a = c'], [[0, { a: 3 }], [1, { a: 3, b: 4 }], [2, { a: 3, b: 4, c: 7 }], [3, { a: 7, b: 4, c: 7 }]]]],
    ['Quando o resultado sai errado, o teste de mesa mostra em que linha o valor desviou.', ['passos', ['Desenhar uma coluna por variável', 'Executar uma linha', 'Anotar o que mudou', 'Repetir até o fim']]]
  ], [
    ['mesa', 'Faça o teste de mesa.', ['x = 5', 'y = x * 2', 'x = y - 1', 'y = x + y'], [1, 2, 3], ['x', 'y']],
    ['mesa', 'Mais um, com três variáveis.', ['a = 10', 'b = 3', 'c = a - b', 'b = c * 2', 'a = b - a'], [2, 3, 4], ['a', 'b', 'c']],
    ['quiz', 'Quando vale a pena fazer um teste de mesa?', ['Quando o resultado sai diferente do esperado', 'Só quando o programa é enorme', 'Nunca, o computador faz isso'], 'Ele ajuda a achar o ponto exato em que o valor sai errado.']
  ]],
  ['Desafio: a conta do mercado', 'Somar, contar e decidir', [
    ['O caixa soma os preços, conta os itens e decide se há desconto. Você já sabe fazer cada parte.', ['codigo', ['total = 0', 'total = total + 30', 'total = total + 80', 'se total > 100:', '    total = total - 10', 'mostre total'], [[0, { total: 0 }], [1, { total: 30 }], [2, { total: 110 }], [3, { total: 110 }], [4, { total: 100 }], [5, { total: 100 }, '100']]]],
    ['Faça um pedaço de cada vez: primeiro a soma, depois o desconto, por fim a mensagem.', ['passos', ['Somar os preços', 'Contar os itens', 'Decidir o desconto', 'Mostrar o total']]]
  ], [
    ['mesa', 'Compra com desconto de 10 e taxa de entrega de 7.', ['total = 0', 'total = total + 60', 'total = total + 55', 'total = total - 10', 'total = total + 7'], [1, 2, 3, 4], ['total']],
    ['quiz', 'O total deu exatamente 100. Há desconto?', ['Não, porque 100 não é maior que 100', 'Sim, porque chegou a 100', 'Depende do dia'], 'A condição é total > 100. Para incluir o 100, seria total >= 100.', ['codigo', ['se total > 100:', '    total = total - 10'], []]],
    ['ordem', 'Monte o programa do caixa.', ['total = 0', 'para cada preço, some em total', 'se total > 100, tire o desconto', 'mostre o total', 'receba o pagamento']]
  ]],
  // ===== Do problema ao plano
  ['Entender a pergunta', 'Descobrir o que foi pedido', [
    ['Antes de programar, responda: o que eu recebo, o que devo entregar e que regras existem?', ['maquina', 'O que recebo', 'As regras', 'O que entrego']],
    ['Se algo não está claro, pergunte. Programar a coisa errada muito bem feita não ajuda ninguém.', ['passos', ['Ler o pedido inteiro', 'Marcar as informações', 'Perguntar o que falta', 'Só então planejar']]]
  ], [
    ['sep', 'Pedido: “Calcule quanto cada amigo paga na pizza de 60 reais”.', ['O programa recebe', 'O programa entrega'], [['O preço da pizza', 0], ['Quantos amigos são', 0], ['Quanto cada um paga', 1]]],
    ['quiz', 'Pedido: “Faça um programa que avise quando estiver quente”. O que falta saber?', ['A partir de quantos graus é quente', 'A cor da tela', 'O nome do programa'], 'Quente precisa virar um número, senão o computador não decide.'],
    ['quiz', 'Você não entendeu uma parte do pedido. O melhor é...', ['perguntar a quem pediu', 'inventar uma regra', 'deixar essa parte de fora sem avisar'], 'Uma pergunta agora economiza muito trabalho depois.']
  ]],
  ['Dividir em partes', 'Quebrar um problema grande', [
    ['Um problema grande assusta. Vários pequenos, não. Divida até cada parte ficar fácil.', ['passos', ['Convidar as pessoas', 'Comprar a comida', 'Enfeitar a sala', 'Escolher as músicas']]],
    ['Cada parte pode ser resolvida e testada sozinha. No fim, junte todas.', ['maquina', 'Problema grande', 'Dividir', 'Partes pequenas']]
  ], [
    ['sep', 'Em um jogo de perguntas, a que parte pertence cada tarefa?', ['Perguntar', 'Conferir', 'Mostrar pontos'], [['Sortear a pergunta', 0], ['Comparar com a resposta certa', 1], ['Escrever o placar na tela', 2], ['Ler o que a pessoa digitou', 0], ['Decidir se ganhou ponto', 1]]],
    ['quiz', 'Qual é a vantagem de dividir?', ['Dá para resolver e testar uma parte de cada vez', 'O programa fica mais curto', 'Não precisa mais planejar'], 'Se algo falhar, você sabe em que parte procurar.'],
    ['ordem', 'Organize a festa: das partes ao todo.', ['Listar o que a festa precisa', 'Dividir as tarefas entre os amigos', 'Cada um fazer a sua parte', 'Juntar tudo no dia', 'Aproveitar a festa']]
  ]],
  ['Desenhar um fluxograma', 'Conhecer as formas do desenho', [
    ['Fluxograma é o desenho de um algoritmo. As setas mostram para onde ir.', ['fluxo', [['ini', 'Início'], ['acao', 'Pegar a mochila'], ['dec', 'Tem prova hoje?', 'Levar a régua', ''], ['fim', 'Fim']]]],
    ['O começo e o fim são arredondados. A ação é um retângulo. A decisão é um losango, com dois caminhos.', ['fluxo', [['ini', 'Arredondado'], ['acao', 'Retângulo'], ['dec', 'Losango?', 'Sim', 'Não'], ['fim', 'Arredondado']]]]
  ], [
    ['sep', 'Que forma cada parte usa?', ['Arredondado', 'Retângulo', 'Losango'], [['Início', 0], ['Somar 5', 1], ['Está chovendo?', 2], ['Fim', 0], ['Mostrar o total', 1], ['Idade maior que 17?', 2]]],
    ['quiz', 'Quantos caminhos saem de um losango?', ['2', '1', 'Nenhum'], 'Um para sim e outro para não.'],
    ['ordem', 'Monte o fluxograma de ligar a TV.', ['Início', 'Apertar o botão de ligar', 'A TV ligou?', 'Escolher o canal', 'Fim']]
  ]],
  ['Ler um fluxograma', 'Seguir as setas até o fim', [
    ['Para ler, comece no início e siga a seta. No losango, responda à pergunta e escolha o caminho.', ['fluxo', [['ini', 'Início'], ['dec', 'Tem fome?', 'Comer', 'Estudar'], ['fim', 'Fim']]]],
    ['Uma seta que volta para cima é uma repetição. Você só sai quando a resposta deixar.', ['fluxo', [['ini', 'Início'], ['rep', 'Mala fechou?', 'Tirar uma roupa'], ['fim', 'Viajar']]]]
  ], [
    ['quiz', 'O número é 8. O que acontece?', ['Mostra “par”', 'Mostra “ímpar”', 'Mostra os dois'], '8 dividido por 2 não deixa resto, então segue pelo sim.', ['fluxo', [['ini', 'Ler o número'], ['dec', 'Resto por 2 é zero?', 'Mostrar “par”', 'Mostrar “ímpar”'], ['fim', 'Fim']]]],
    ['quiz', 'O balde cabe 3 canecas e está vazio. Quantas vezes a ação acontece?', ['3', '1', 'Nunca para'], 'Depois da terceira caneca o balde está cheio, e o caminho segue para o fim.', ['fluxo', [['ini', 'Balde vazio'], ['rep', 'Balde cheio?', 'Colocar uma caneca'], ['fim', 'Levar o balde']]]],
    ['quiz', 'Não está frio. Quais ações acontecem?', ['Só “Sair”', '“Pegar o casaco” e “Sair”', 'Nenhuma'], 'O caminho do não pula o casaco e vai direto para sair.', ['fluxo', [['ini', 'Início'], ['dec', 'Está frio?', 'Pegar o casaco', ''], ['acao', 'Sair'], ['fim', 'Fim']]]]
  ]],
  ['Escrever em português estruturado', 'Escrever o plano quase como código', [
    ['Português estruturado é um rascunho do programa: palavras simples, uma ordem por linha e recuo para mostrar o que está dentro.', ['codigo', ['leia idade', 'se idade >= 16:', '    mostre "Pode votar"', 'senão:', '    mostre "Ainda não"'], [[0, { idade: 18 }], [1, { idade: 18 }], [2, { idade: 18 }, 'Pode votar']]]],
    ['O recuo importa. A linha empurrada para a direita pertence à linha de cima que termina com dois pontos.', ['codigo', ['repita 2 vezes:', '    mostre "dentro"', 'mostre "fora"'], [[0, {}], [1, {}, 'dentro'], [0, {}], [1, {}, 'dentro'], [2, {}, 'fora']]]]
  ], [
    ['ordem', 'Monte o programa que diz se a pessoa pode votar.', ['leia idade', 'se idade >= 16:', '    mostre "Pode votar"', 'senão:', '    mostre "Ainda não"']],
    ['lac', 'Complete o programa que soma dois números.', '___ a\n___ b\ntotal = ___\nmostre total', ['leia', 'leia', 'a + b'], ['a - b', 'repita']],
    ['quiz', 'Quantas vezes aparece “fora”?', ['1', '2', '3'], 'Sem recuo, a linha está fora da repetição.', ['codigo', ['repita 3 vezes:', '    mostre "dentro"', 'mostre "fora"'], []]]
  ]],
  ['Testar o plano', 'Conferir com exemplos conhecidos', [
    ['Teste o plano com um caso em que você já sabe a resposta. Se bater, passe para o próximo.', ['maquina', '6 e 8', 'Média', '7']],
    ['Um teste só não basta. Escolha casos diferentes: um comum, um pequeno e um bem no limite.', ['passos', ['Nota 8: aprovado', 'Nota 2: recuperação', 'Nota 6: aprovado, bem no limite']]]
  ], [
    ['quiz', 'O programa calcula a média de dois números. Entrada 10 e 4. O que ele deve mostrar?', ['7', '14', '6'], '10 mais 4 dá 14, dividido por 2 dá 7.'],
    ['quiz', 'A regra é “a partir de 18 anos”. Qual idade é o melhor teste de limite?', ['18', '40', '5'], 'É no limite que se descobre a troca de > por >=.'],
    ['erro', 'Este plano deveria calcular a média de a e b. Clique na linha com o bug.', ['leia a', 'leia b', 'soma = a + b', 'media = soma / 3', 'mostre media'], 3, 'São dois números, então a divisão é por 2.']
  ]],
  ['Casos estranhos', 'Pensar no que pode dar errado', [
    ['E se a pessoa digitar uma letra no lugar da idade? E se a lista estiver vazia? Esses são os casos estranhos.', ['fluxo', [['ini', 'Ler a idade'], ['dec', 'É um número?', 'Seguir', 'Pedir de novo'], ['fim', 'Fim']]]],
    ['Dividir por zero, por exemplo, não existe. O programa precisa conferir antes.', ['codigo', ['se amigos == 0:', '    mostre "Chame alguém!"', 'senão:', '    cada = 60 / amigos'], [[0, { amigos: 0 }], [1, { amigos: 0 }, 'Chame alguém!']]]]
  ], [
    ['sep', 'Um programa pede a idade. O valor é normal ou estranho?', ['Normal', 'Estranho'], [['25', 0], ['-3', 1], ['abc', 1], ['80', 0], ['999', 1]]],
    ['quiz', 'Um programa divide a conta pelo número de pessoas. Que caso é perigoso?', ['0 pessoas', '2 pessoas', '10 pessoas'], 'Não existe divisão por zero. O programa quebraria.'],
    ['lac', 'Peça a nota de novo enquanto ela não estiver entre 0 e 10.', 'leia nota\nenquanto nota < ___ ou nota > ___:\n    ___', ['0', '10', 'leia nota'], ['5', 'mostre nota']]
  ]],
  ['Melhorar o plano', 'Deixar mais curto e mais claro', [
    ['Primeiro faça funcionar. Depois melhore: troque linhas repetidas por uma repetição e nomes ruins por nomes claros.', ['robo', ['r...x'], '4(d)']],
    ['Teste de novo depois de cada mudança. Melhorar não pode mudar o resultado.', ['passos', ['Funciona?', 'Deixar mais simples', 'Testar de novo']]]
  ], [
    ['robo', 'Dá para ir ordem por ordem, mas tente com no máximo 4 blocos.', ['r...', '...#', '...x'], 4, 1],
    ['quiz', 'Qual versão é melhor?', ['repita 10 vezes: mostre "Oi"', 'Escrever mostre "Oi" dez vezes', 'As duas são iguais em tudo'], 'Se o texto mudar, você corrige em um lugar só.'],
    ['ordem', 'Coloque as etapas de melhoria em ordem.', ['Fazer funcionar', 'Achar o que se repete', 'Simplificar', 'Testar de novo']]
  ]],
  ['Explicar para alguém', 'Usar a explicação para achar falhas', [
    ['Explique seu plano em voz alta, linha por linha. Muitas vezes você acha o erro no meio da frase.', ['passos', ['Dizer o que o plano recebe', 'Dizer o que cada linha faz', 'Dizer o que ele entrega']]],
    ['Tem gente que explica para um patinho de borracha na mesa. Parece brincadeira, mas funciona.', ['maquina', 'Sua explicação', 'Ouvir com atenção', 'O erro aparece']]
  ], [
    ['quiz', 'Qual explicação ajuda mais?', ['O programa soma os preços e mostra o total', 'O programa faz umas contas lá', 'É só um monte de linhas'], 'Diga o que entra, o que acontece e o que sai.'],
    ['quiz', 'O que este programa faz?', ['Conta quantas notas são 6 ou mais', 'Soma todas as notas', 'Mostra a maior nota'], 'Ele começa em zero e soma 1 a cada nota que passa na condição.', ['codigo', ['n = 0', 'para cada nota:', '    se nota >= 6:', '        n = n + 1', 'mostre n'], []]],
    ['lac', 'Complete a explicação do programa que acha o maior número.', 'guarde o ___ número como maior\ncompare com os ___\nno fim, ___ o maior', ['primeiro', 'outros', 'mostre'], ['último', 'apague']]
  ]],
  ['Projeto: planejar um jogo de adivinhação', 'Usar tudo o que você aprendeu', [
    ['O computador sorteia um número de um a cem. A pessoa chuta, e ele responde: é maior ou é menor, até acertar.', ['fluxo', [['ini', 'Sortear o número'], ['rep', 'Acertou?', 'Dar a dica e pedir outro'], ['fim', 'Mostrar as tentativas']]]],
    ['O jogo tem variável, contador, decisão e repetição. Na próxima etapa você vai escrever isso em Python de verdade.', ['codigo', ['segredo = 40', 'tentativas = 0', 'enquanto chute != segredo:', '    tentativas = tentativas + 1', '    dê a dica'], [[0, { segredo: 40 }], [1, { segredo: 40, tentativas: 0 }], [2, { segredo: 40, tentativas: 0, chute: 70 }], [3, { segredo: 40, tentativas: 1, chute: 70 }], [4, { segredo: 40, tentativas: 1, chute: 70 }, 'É menor!']]]]
  ], [
    ['ordem', 'Monte o plano do jogo.', ['Sortear o número secreto', 'Zerar as tentativas', 'Pedir um chute', 'Dar a dica enquanto o chute estiver errado', 'Mostrar o número de tentativas']],
    ['lac', 'Complete a dica.', 'se chute > segredo:\n    mostre ___\nsenão:\n    mostre ___', ['"É menor!"', '"É maior!"'], ['"Acertou!"']],
    ['mesa', 'O contador do jogo, com três chutes.', ['tentativas = 0', 'tentativas = tentativas + 1', 'tentativas = tentativas + 1', 'tentativas = tentativas + 1'], [0, 1, 2, 3], ['tentativas']],
    ['quiz', 'De 1 a 100, qual é o melhor primeiro chute?', ['50, porque corta as opções pela metade', '1, para ir em ordem', '100, porque é o maior'], 'Cada chute no meio elimina metade dos números. Em até 7 chutes você acerta.']
  ]]
];
export const UNIDADES_LOGICA = ['Pensar em passos', 'Decidir e repetir', 'Dados e quadros', 'Do problema ao plano'];
