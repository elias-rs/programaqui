// Lições 41 a 60: o começo da programação imperativa, já no editor.
// t: título; o: objetivo; aula: fala + cena; p: passos da tarefa; d: dica; ini: código inicial;
// m: um código que resolve; q: testes [descrição, conta em Python, entradas digitadas]
export const PYTHON = [
  { t: 'Conhecer o editor', doc: 'tutorial/interpreter', o: 'Escrever e executar a primeira linha', arq: 'comeco.py',
    aula: [
      ['Este é o editor. Do lado esquerdo fica a tarefa, no meio fica o código e embaixo fica o terminal, onde o resultado aparece.', ['maquina', 'Código no editor', 'Executar', 'Texto no terminal']],
      ['Escreva a linha, aperte Executar e veja o que acontece. O atalho é a tecla F cinco.', ['codigo', ['print("Cheguei")'], [[0, {}, 'Cheguei']]]]
    ],
    p: ['Escreva print("Cheguei")', 'Aperte Executar ou F5', 'Veja o texto no terminal'], d: 'As letras cinza mostram o que digitar. Os parênteses e as aspas fazem parte da ordem.',
    ini: '', m: 'print("Cheguei")', q: [['Mostra Cheguei no terminal', "'cheguei' in saida.lower()"]] },
  { t: 'Olá, mundo!', doc: 'tutorial/introduction', o: 'Mostrar um texto na tela', arq: 'ola.py',
    aula: [
      ['A ordem print mostra um texto na tela. O texto vai entre aspas, dentro dos parênteses.', ['codigo', ['print("Olá, mundo!")'], [[0, {}, 'Olá, mundo!']]]],
      ['Quase todo programador começou com esta frase. Agora é a sua vez.', ['maquina', '"Olá, mundo!"', 'print', 'Olá, mundo!']]
    ],
    p: ['Mostre a frase Olá, mundo!', 'Confira a vírgula e a exclamação'], d: 'Maiúsculas e acentos contam: escreva a frase igualzinha.',
    ini: '', m: 'print("Olá, mundo!")', q: [['Mostra exatamente Olá, mundo!', "linhas[0] == 'Olá, mundo!'"]] },
  { t: 'Mostrar várias coisas', doc: 'tutorial/introduction#first-steps-towards-programming', o: 'Usar vários prints e a vírgula', arq: 'varias.py',
    aula: [
      ['Cada print começa uma linha nova na tela.', ['codigo', ['print("Um")', 'print("Dois")'], [[0, {}, 'Um'], [1, {}, 'Dois']]]],
      ['Com vírgula, um só print mostra várias coisas na mesma linha, separadas por um espaço.', ['codigo', ['print("Tenho", 12, "anos")'], [[0, {}, 'Tenho 12 anos']]]]
    ],
    p: ['Mostre Bom dia em uma linha', 'Na linha seguinte, mostre Hoje é dia e o número 15, com vírgula'], d: 'O número vai sem aspas: print("Hoje é dia", 15).',
    ini: '', m: 'print("Bom dia")\nprint("Hoje é dia", 15)', q: [['A primeira linha é Bom dia', "linhas[0] == 'Bom dia'"], ['A segunda linha é Hoje é dia 15', "len(linhas) > 1 and linhas[1] == 'Hoje é dia 15'"]] },
  { t: 'Comentários', doc: 'tutorial/introduction', o: 'Deixar recados que o Python ignora', arq: 'recados.py',
    aula: [
      ['O que vem depois do sinal de cerquilha é um comentário. O Python pula essa parte: ela é um recado para quem lê.', ['codigo', ['# Mostra a saudação', 'print("Oi")'], [[1, {}, 'Oi']]]],
      ['Comentário bom explica o porquê. O que a linha faz, o código já conta.', ['passos', ['Explicar uma decisão', 'Avisar um cuidado', 'Desligar uma linha por um momento']]]
    ],
    p: ['Escreva um comentário na primeira linha', 'Desligue a linha do Tchau, colocando # na frente dela'], d: 'Coloque o cursor na linha e use Ctrl + / para ligar ou desligar o comentário.',
    ini: '\nprint("Oi")\nprint("Tchau")', m: '# Meu programa\nprint("Oi")\n# print("Tchau")', q: [['Tem um comentário', "'#' in codigo"], ['Mostra Oi', "'Oi' in saida"], ['Tchau não aparece', "'Tchau' not in saida and 'Tchau' in codigo"]] },
  { t: 'Aspas simples e duplas', doc: 'tutorial/introduction#text', o: 'Colocar aspas dentro do texto', arq: 'aspas.py',
    aula: [
      ['O texto pode usar aspas duplas ou simples, desde que comece e termine com a mesma.', ['codigo', ['print("Oi")', "print('Oi')"], [[0, {}, 'Oi'], [1, {}, 'Oi']]]],
      ['Isso ajuda quando o próprio texto tem aspas: use um tipo por fora e o outro por dentro.', ['codigo', ["print('Ela disse \"sim\"')"], [[0, {}, 'Ela disse "sim"']]]]
    ],
    p: ['Mostre: Ele gritou "gol"', 'As aspas duplas precisam aparecer na tela'], d: "Use aspas simples por fora: print('Ele gritou \"gol\"')",
    ini: '', m: "print('Ele gritou \"gol\"')", q: [['Mostra Ele gritou "gol"', "linhas[0] == 'Ele gritou \"gol\"'"]] },
  { t: 'Quando aparece um erro', doc: 'tutorial/errors#syntax-errors', o: 'Ler a mensagem e consertar', arq: 'conserto.py',
    aula: [
      ['Erro não é fim de linha. A mensagem diz em que linha o Python se perdeu e o que ele esperava.', ['codigo', ['print("Oi"'], [[0, {}, 'Linha 1: falta fechar o parêntese']]]],
      ['Vá até a linha, compare com um exemplo que funciona e conserte uma coisa de cada vez.', ['passos', ['Ler a mensagem', 'Ir até a linha', 'Consertar uma coisa', 'Executar de novo']]]
    ],
    p: ['Execute e leia o erro', 'Conserte a linha indicada', 'Execute de novo até as duas frases aparecerem'], d: 'Na primeira linha falta fechar o parêntese. Na segunda, print foi escrito errado.',
    ini: 'print("Primeira frase"\nprnt("Segunda frase")', m: 'print("Primeira frase")\nprint("Segunda frase")', q: [['Mostra Primeira frase', "'Primeira frase' in linhas"], ['Mostra Segunda frase', "'Segunda frase' in linhas"]] },
  { t: 'Variáveis', doc: 'tutorial/introduction#numbers', o: 'Guardar um valor e usar depois', arq: 'variaveis.py',
    aula: [
      ['Para criar uma variável, escreva o nome, o sinal de igual e o valor.', ['codigo', ['nome = "Bia"', 'print(nome)'], [[0, { nome: '"Bia"' }], [1, { nome: '"Bia"' }, 'Bia']]]],
      ['No print, o nome da variável vai sem aspas. Com aspas, apareceria a palavra nome.', ['codigo', ['nome = "Bia"', 'print("nome")', 'print(nome)'], [[0, { nome: '"Bia"' }], [1, { nome: '"Bia"' }, 'nome'], [2, { nome: '"Bia"' }, 'Bia']]]]
    ],
    p: ['Crie a variável cidade com o nome de uma cidade', 'Mostre a variável com print'], d: 'cidade = "Salvador" e, embaixo, print(cidade).',
    ini: '', m: 'cidade = "Salvador"\nprint(cidade)', q: [['Existe a variável cidade, com texto', "isinstance(v.get('cidade'), str) and len(v['cidade']) > 0"], ['Mostra o valor dela', "v['cidade'] in saida"]] },
  { t: 'Números inteiros e com vírgula', doc: 'tutorial/introduction#numbers', o: 'Usar ponto no lugar da vírgula', arq: 'numeros.py',
    aula: [
      ['Números inteiros são escritos direto. Nos números quebrados, o Python usa ponto no lugar da vírgula.', ['codigo', ['idade = 12', 'altura = 1.52'], [[0, { idade: 12 }], [1, { idade: 12, altura: 1.52 }]]]],
      ['Se você usar vírgula, o Python entende dois valores separados.', ['codigo', ['altura = 1,52', 'print(altura)'], [[0, { altura: '(1, 52)' }], [1, { altura: '(1, 52)' }, '(1, 52)']]]]
    ],
    p: ['Guarde 3 na variável quantidade', 'Guarde 4 e meio na variável preco', 'Mostre as duas'], d: 'Quatro e meio se escreve 4.5.',
    ini: '', m: 'quantidade = 3\npreco = 4.5\nprint(quantidade, preco)', q: [['quantidade vale 3', "v.get('quantidade') == 3"], ['preco vale 4.5', "v.get('preco') == 4.5"], ['Mostra os dois valores', "'3' in saida and '4.5' in saida"]] },
  { t: 'As quatro contas', doc: 'tutorial/introduction#numbers', o: 'Somar, subtrair, multiplicar e dividir', arq: 'contas.py',
    aula: [
      ['Mais e menos são os de sempre. Vezes é um asterisco e dividir é uma barra.', ['codigo', ['print(7 + 2)', 'print(7 - 2)', 'print(7 * 2)', 'print(7 / 2)'], [[0, {}, '9'], [1, {}, '5'], [2, {}, '14'], [3, {}, '3.5']]]],
      ['Multiplicação e divisão vêm antes. Use parênteses para mudar a ordem.', ['codigo', ['print(2 + 3 * 4)', 'print((2 + 3) * 4)'], [[0, {}, '14'], [1, {}, '20']]]]
    ],
    p: ['Guarde em total o preço de 6 pães a 0.75 cada', 'Mostre total', 'Mostre quanto sobra de uma nota de 10'], d: 'total = 6 * 0.75. Para a sobra: print(10 - total).',
    ini: '', m: 'total = 6 * 0.75\nprint(total)\nprint(10 - total)', q: [['total vale 4.5', "v.get('total') == 4.5"], ['Mostra o total', "'4.5' in saida"], ['Mostra a sobra', "'5.5' in saida"]] },
  { t: 'Desafio: seu cartão de visita', doc: 'tutorial/introduction#text', o: 'Juntar textos e variáveis', arq: 'cartao.py',
    aula: [
      ['Você já sabe tudo o que precisa: print, variáveis e textos. Agora monte o seu cartão.', ['codigo', ['nome = "Rui"', 'print("==========")', 'print("Nome:", nome)', 'print("==========")'], [[0, { nome: '"Rui"' }], [1, { nome: '"Rui"' }, '=========='], [2, { nome: '"Rui"' }, 'Nome: Rui'], [3, { nome: '"Rui"' }, '==========']]]]
    ],
    p: ['Crie as variáveis nome e profissao', 'Mostre uma linha de enfeite, como ==========', 'Mostre o nome e a profissão', 'Feche com outra linha de enfeite'], d: 'Pode inventar a profissão: astronauta também vale.', livre: true,
    ini: '# Meu cartão\n', m: '# Meu cartão\nnome = "Rui"\nprofissao = "Padeiro"\nprint("==========")\nprint("Nome:", nome)\nprint("Profissão:", profissao)\nprint("==========")', q: [['Tem as variáveis nome e profissao', "isinstance(v.get('nome'), str) and isinstance(v.get('profissao'), str)"], ['Mostra o nome', "v['nome'] in saida"], ['Mostra a profissão', "v['profissao'] in saida"], ['Tem pelo menos 4 linhas', 'len(linhas) >= 4']] },
  { t: 'Perguntar com input', doc: 'builtins/functions#input', o: 'Receber o que a pessoa digita', arq: 'pergunta.py',
    aula: [
      ['A ordem input faz uma pergunta e espera a resposta. O que a pessoa digitar vai para a variável.', ['codigo', ['nome = input("Seu nome? ")', 'print("Oi,", nome)'], [[0, { nome: '"Ana"' }, 'Seu nome? Ana'], [1, { nome: '"Ana"' }, 'Oi, Ana']]]],
      ['Quando você executar, responda no terminal e aperte Enter.', ['maquina', 'A pessoa digita', 'input guarda', 'O programa usa']]
    ],
    p: ['Pergunte o nome da pessoa', 'Responda com Prazer, e o nome dela'], d: 'nome = input("Como você se chama? ") e depois print("Prazer,", nome).',
    ini: '', m: 'nome = input("Como você se chama? ")\nprint("Prazer,", nome)', q: [['Usa o nome que a pessoa digitou', "'Prazer' in saida and saida.count('Lia') >= 2", ['Lia']], ['Funciona com outro nome', "'Prazer' in saida and saida.count('Tomás') >= 2", ['Tomás']]] },
  { t: 'Transformar texto em número', doc: 'builtins/functions#int', o: 'Usar int e float', arq: 'idade.py',
    aula: [
      ['O input sempre entrega texto. Para fazer conta, transforme com int, para inteiros, ou float, para números com ponto.', ['codigo', ['idade = int(input("Idade? "))', 'print(idade + 1)'], [[0, { idade: 12 }, 'Idade? 12'], [1, { idade: 12 }, '13']]]],
      ['Sem o int, o Python reclama: não dá para somar texto com número.', ['codigo', ['idade = "12"', 'print(idade + 1)'], [[0, { idade: '"12"' }], [1, { idade: '"12"' }, 'Erro: texto + número']]]]
    ],
    p: ['Pergunte a idade e transforme em número', 'Mostre a idade daqui a 10 anos'], d: 'idade = int(input("Sua idade? ")). Repare nos dois parênteses no fim.',
    ini: '', m: 'idade = int(input("Sua idade? "))\nprint("Daqui a 10 anos:", idade + 10)', q: [['Quem tem 12 terá 22', "'22' in saida", ['12']], ['Quem tem 35 terá 45', "'45' in saida", ['35']]] },
  { t: 'f-strings', doc: 'tutorial/inputoutput#formatted-string-literals', o: 'Encaixar variáveis no meio do texto', arq: 'encaixe.py',
    aula: [
      ['Com a letra efe antes das aspas, o que estiver entre chaves vira valor. O texto fica fácil de ler.', ['codigo', ['nome = "Caio"', 'print(f"Oi, {nome}!")'], [[0, { nome: '"Caio"' }], [1, { nome: '"Caio"' }, 'Oi, Caio!']]]],
      ['Dentro das chaves também cabe uma conta.', ['codigo', ['n = 6', 'print(f"O dobro de {n} é {n * 2}")'], [[0, { n: 6 }], [1, { n: 6 }, 'O dobro de 6 é 12']]]]
    ],
    p: ['Use as variáveis que já estão prontas', 'Mostre: Bia tem 9 anos.', 'Use uma f-string, com o ponto no fim'], d: 'print(f"{nome} tem {idade} anos.")',
    ini: 'nome = "Bia"\nidade = 9\n', m: 'nome = "Bia"\nidade = 9\nprint(f"{nome} tem {idade} anos.")', q: [['Mostra Bia tem 9 anos.', "'Bia tem 9 anos.' in linhas"], ['Usa uma f-string', "'{nome}' in codigo and '{idade}' in codigo"]] },
  { t: 'Casas decimais', doc: 'tutorial/inputoutput#formatted-string-literals', o: 'Mostrar dinheiro com duas casas', arq: 'dinheiro.py',
    aula: [
      ['Dividir dez por três dá uma fila de números. Para mostrar só duas casas, escreva dois pontos, ponto, dois, efe.', ['codigo', ['v = 10 / 3', 'print(v)', 'print(f"{v:.2f}")'], [[0, { v: 3.3333333333333335 }], [1, { v: 3.3333333333333335 }, '3.3333333333333335'], [2, { v: 3.3333333333333335 }, '3.33']]]],
      ['O valor guardado não muda. Só a forma de mostrar fica mais bonita.', ['maquina', '4.5', ':.2f', '4.50']]
    ],
    p: ['A conta de 50 reais foi dividida por 3 amigos', 'Mostre R$ e o valor de cada um, com duas casas'], d: 'print(f"R$ {cada:.2f}")',
    ini: 'cada = 50 / 3\n', m: 'cada = 50 / 3\nprint(f"R$ {cada:.2f}")', q: [['Mostra R$ 16.67', "'R$ 16.67' in saida"]] },
  { t: 'Resto e divisão inteira', doc: 'tutorial/introduction#numbers', o: 'Usar // e %', arq: 'resto.py',
    aula: [
      ['Duas barras dão a divisão sem quebrar. O sinal de porcentagem dá o que sobra.', ['codigo', ['print(17 // 5)', 'print(17 % 5)'], [[0, {}, '3'], [1, {}, '2']]]],
      ['Com 17 balas para 5 crianças, cada uma ganha 3 e sobram 2. O resto também diz se um número é par: par sobra zero.', ['codigo', ['print(8 % 2)', 'print(9 % 2)'], [[0, {}, '0'], [1, {}, '1']]]]
    ],
    p: ['Em 135 minutos, quantas horas inteiras cabem?', 'Guarde as horas em horas e os minutos que sobram em minutos', 'Mostre os dois'], d: 'Uma hora tem 60 minutos: use total // 60 e total % 60.',
    ini: 'total = 135\n', m: 'total = 135\nhoras = total // 60\nminutos = total % 60\nprint(horas, "h", minutos, "min")', q: [['horas vale 2', "v.get('horas') == 2"], ['minutos vale 15', "v.get('minutos') == 15"], ['Mostra os dois', "'2' in saida and '15' in saida"]] },
  { t: 'Juntar e repetir textos', doc: 'tutorial/introduction#text', o: 'Usar + e * com textos', arq: 'textos.py',
    aula: [
      ['Com textos, o mais junta e o asterisco repete.', ['codigo', ['print("guarda" + "-chuva")', 'print("ha" * 3)'], [[0, {}, 'guarda-chuva'], [1, {}, 'hahaha']]]],
      ['Assim fica fácil desenhar uma linha do tamanho que quiser.', ['codigo', ['print("-" * 20)'], [[0, {}, '--------------------']]]]
    ],
    p: ['Mostre uma linha com 12 asteriscos, usando a multiplicação', 'Junte nome e sobrenome com um espaço no meio e mostre'], d: 'print("*" * 12). Para juntar: print(nome + " " + sobrenome).',
    ini: 'nome = "Rosa"\nsobrenome = "Lima"\n', m: 'nome = "Rosa"\nsobrenome = "Lima"\nprint("*" * 12)\nprint(nome + " " + sobrenome)', q: [['Mostra 12 asteriscos', "'*' * 12 in linhas"], ['Usa a multiplicação', "'* 12' in codigo or '*12' in codigo or '12 *' in codigo or '12*' in codigo"], ['Mostra Rosa Lima', "'Rosa Lima' in linhas"]] },
  { t: 'Tamanho de um texto', doc: 'builtins/functions#len', o: 'Contar letras com len', arq: 'tamanho.py',
    aula: [
      ['A função len conta quantos caracteres o texto tem. Espaço e pontuação também contam.', ['codigo', ['print(len("casa"))', 'print(len("bom dia"))'], [[0, {}, '4'], [1, {}, '7']]]],
      ['É assim que um site sabe que a senha está curta.', ['fluxo', [['ini', 'Ler a senha'], ['dec', 'len(senha) < 8?', 'Pedir outra', 'Aceitar'], ['fim', 'Fim']]]]
    ],
    p: ['Pergunte uma palavra', 'Mostre quantas letras ela tem'], d: 'palavra = input("Palavra? ") e depois print(len(palavra)).',
    ini: '', m: 'palavra = input("Palavra? ")\nprint(len(palavra), "letras")', q: [['abacaxi tem 7 letras', "'7' in saida", ['abacaxi']], ['sol tem 3 letras', "'3' in saida", ['sol']]] },
  { t: 'Maiúsculas e minúsculas', doc: 'builtins/stdtypes#str.upper', o: 'Usar upper, lower e title', arq: 'letras.py',
    aula: [
      ['Escreva ponto e o nome da ação depois do texto. upper deixa tudo maiúsculo e lower deixa tudo minúsculo.', ['codigo', ['nome = "Ana Luz"', 'print(nome.upper())', 'print(nome.lower())'], [[0, { nome: '"Ana Luz"' }], [1, { nome: '"Ana Luz"' }, 'ANA LUZ'], [2, { nome: '"Ana Luz"' }, 'ana luz']]]],
      ['Isso ajuda a comparar respostas: sim, Sim e SIM viram a mesma coisa.', ['maquina', 'SIM, Sim, sim', 'lower()', 'sim']]
    ],
    p: ['Pergunte o nome', 'Mostre o nome todo em maiúsculas', 'Mostre o nome todo em minúsculas'], d: 'print(nome.upper()). Não esqueça os parênteses depois de upper.',
    ini: '', m: 'nome = input("Nome? ")\nprint(nome.upper())\nprint(nome.lower())', q: [['Mostra em maiúsculas', "'MARIA' in saida", ['Maria']], ['Mostra em minúsculas', "'joão' in saida and 'JOÃO' in saida", ['João']]] },
  { t: 'Um pedaço do texto', doc: 'tutorial/introduction#text', o: 'Pegar letras pela posição', arq: 'pedaco.py',
    aula: [
      ['Cada letra tem uma posição, e a contagem começa no zero. A primeira letra é a posição zero.', ['codigo', ['fruta = "caju"', 'print(fruta[0])', 'print(fruta[3])'], [[0, { fruta: '"caju"' }], [1, { fruta: '"caju"' }, 'c'], [2, { fruta: '"caju"' }, 'u']]]],
      ['Com dois pontos você pega uma fatia. O número da direita fica de fora.', ['codigo', ['fruta = "caju"', 'print(fruta[0:2])'], [[0, { fruta: '"caju"' }], [1, { fruta: '"caju"' }, 'ca']]]]
    ],
    p: ['Mostre a primeira letra de palavra', 'Mostre as quatro primeiras letras, com uma fatia'], d: 'palavra[0] é a primeira letra. palavra[0:4] vai da posição 0 até a 3.',
    ini: 'palavra = "programa"\n', m: 'palavra = "programa"\nprint(palavra[0])\nprint(palavra[0:4])', q: [['Mostra p', "'p' in linhas"], ['Mostra prog', "'prog' in linhas"], ['Usa a posição entre colchetes', "'[' in codigo"]] },
  { t: 'Desafio: calculadora de troco', doc: 'tutorial/inputoutput#formatted-string-literals', o: 'Perguntar, calcular e mostrar', arq: 'troco.py',
    aula: [
      ['O caixa pergunta o preço e quanto a pessoa pagou. O troco é a diferença, mostrada com duas casas.', ['codigo', ['preco = 7.5', 'pago = 10.0', 'troco = pago - preco', 'print(f"Troco: R$ {troco:.2f}")'], [[0, { preco: 7.5 }], [1, { preco: 7.5, pago: 10 }], [2, { preco: 7.5, pago: 10, troco: 2.5 }], [3, { preco: 7.5, pago: 10, troco: 2.5 }, 'Troco: R$ 2.50']]]]
    ],
    p: ['Pergunte o preço e transforme em número com float', 'Pergunte quanto a pessoa pagou', 'Calcule o troco', 'Mostre o troco com duas casas'], d: 'Lembre da ordem: primeiro o preço, depois o valor pago. Use ponto no lugar da vírgula.', livre: true,
    ini: '# Calculadora de troco\n', m: '# Calculadora de troco\npreco = float(input("Preço? "))\npago = float(input("Valor pago? "))\ntroco = pago - preco\nprint(f"Troco: R$ {troco:.2f}")', q: [['Preço 7.50, pago 10: troco 2.50', "'2.50' in saida", ['7.50', '10']], ['Preço 12.35, pago 20: troco 7.65', "'7.65' in saida", ['12.35', '20']]] }
];
export const UNIDADES_PYTHON = ['Primeiras linhas', 'Conversar com o programa'];
