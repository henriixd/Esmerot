// Esmerot: tabelas do jogo (itens, monstros, magias, missões). Mexa aqui para balancear.
const VERSAO=64;
const VOC=[
 {n:'Cavaleiro',hp:15,mp:5,start:['club','robe'],d:'Corpo a corpo, aguenta muito dano.',sk:'Espada',show:['cl_red','pants','bo1','b_scale','s_1','x_lsword']},
 {n:'Arqueiro',hp:10,mp:12,start:['sbow','robe'],d:'Ataca de longe com arcos e bestas.',sk:'Distância',show:['cl_green','pants','bo4','b_leath','h_cap','x_bow']},
 {n:'Mago',hp:7,mp:26,start:['st1','robe'],d:'Cajados e magias de fogo e raio.',sk:'Magia',show:['pants','bo1','b_rober','h_w3','x_st2']},
 {n:'Druida',hp:8,mp:24,start:['st1','robe'],d:'Gelo, veneno e a força da mata.',sk:'Magia',show:['pants','bo4','b_robeb','h_w2','x_st4']},
 {n:'Ninja',hp:10,mp:10,start:['adaga','robe'],d:'Muito rápido, acerta mais críticos e fica invisível.',sk:'Espada'},
 {n:'Necromante',hp:8,mp:25,start:['cosso','robe'],d:'Magia das sombras. Chama esqueletos para lutar por ele.',sk:'Magia'},
 {n:'Monge',hp:12,mp:12,start:['bastao','robe'],d:'Ataca 35% mais rápido, com combos de socos.',sk:'Espada'},
 {n:'Bárbaro',hp:17,mp:4,start:['machg','robe'],d:'Quanto menos vida ele tem, mais forte ele bate.',sk:'Espada'},
 {n:'Paladino',hp:13,mp:14,start:['maca','robe'],d:'Muito resistente: recebe 15% menos dano sempre.',sk:'Espada'},
 {n:'Engenheiro',hp:11,mp:12,start:['pdardo','robe'],d:'Atira de longe e monta robôs que atiram sozinhos.',sk:'Distância'}];
// classe parecida: usa as mesmas armaduras e armas comuns dela
const HER=[0,1,2,3,0,2,0,0,0,1],magico=v=>HER[v]>1;
const EL={sombra:['#b86bff','cloud_neg'],fogo:['#ff8a2b','cloud_fire'],gelo:['#7fd0ff','cloud_cold'],terra:['#7de03a','cloud_poison'],energia:['#e08bff','bolt'],fisico:['#ff3b30',''],sol:['#ffd23a','bolt']};
// s = lugar no corpo; v = classes; d = camada no boneco
const ITEMS={
 club:{n:'Porrete',s:'arma',i:'club',d:'x_club',atk:10,lv:1,v:[0]},
 ssword:{n:'Espada Curta',s:'arma',i:'ssword',d:'x_ssword',atk:14,lv:5,v:[0]},
 lsword:{n:'Espada Longa',s:'arma',i:'lsword',d:'x_lsword',atk:19,lv:10,v:[0]},
 scim:{n:'Cimitarra',s:'arma',i:'scim',d:'x_scim',atk:24,lv:16,v:[0]},
 axe:{n:'Machado do Norte',s:'arma',i:'axe',d:'x_axe',atk:29,lv:22,v:[0]},
 falc:{n:'Lâmina Rubra',s:'arma',i:'falc',d:'x_falc',atk:35,lv:29,v:[0]},
 gsword:{n:'Montante',s:'arma',i:'gsword',d:'x_gsword',atk:42,lv:37,v:[0]},
 dsword:{n:'Espada Gêmea',s:'arma',i:'dsword',d:'x_dsword',atk:50,lv:47,v:[0]},
 tsword:{n:'Trilâmina Azul',s:'arma',i:'tsword',d:'x_tsword',atk:60,lv:60,v:[0]},
 tsword3:{n:'Trilâmina de Esmerot',s:'arma',i:'tsword3',d:'x_tsword3',atk:74,lv:78,v:[0]},
 sbow:{n:'Arco Simples',s:'arma',i:'sbow',d:'x_bow',atk:10,lv:1,v:[1],rng:6},
 sbow2:{n:'Arco de Caça',s:'arma',i:'sbow2',d:'x_bow2',atk:17,lv:9,v:[1],rng:6},
 lbow:{n:'Arco Longo',s:'arma',i:'lbow',d:'x_bow3',atk:25,lv:18,v:[1],rng:7},
 lbow3:{n:'Arco Élfico',s:'arma',i:'lbow3',d:'x_gbow',atk:35,lv:31,v:[1],rng:7},
 arb:{n:'Besta Real',s:'arma',i:'arb',d:'x_arb',atk:48,lv:48,v:[1],rng:7},
 arb3:{n:'Besta do Trovão',s:'arma',i:'arb3',d:'x_arb3',atk:66,lv:70,v:[1],rng:7,el:'energia'},
 st1:{n:'Cajado de Aprendiz',s:'arma',i:'staff2',d:'x_st1',atk:10,lv:1,v:[2,3],rng:5,el:'energia'},
 st2:{n:'Cajado da Brasa',s:'arma',i:'staff3',d:'x_st2',atk:15,lv:6,v:[2,3],rng:5,el:'fogo'},
 st3:{n:'Cajado Gélido',s:'arma',i:'staff4',d:'x_st3',atk:21,lv:13,v:[2,3],rng:5,el:'gelo'},
 st4:{n:'Cajado da Floresta',s:'arma',i:'staff5',d:'x_st4',atk:27,lv:20,v:[2,3],rng:6,el:'terra'},
 st5:{n:'Cajado da Nevasca',s:'arma',i:'staff6',d:'x_st5',atk:34,lv:28,v:[2,3],rng:6,el:'gelo'},
 st6:{n:'Cajado Vulcânico',s:'arma',i:'staff9',d:'x_st6',atk:43,lv:38,v:[2,3],rng:6,el:'fogo'},
 st7:{n:'Cajado do Trovão',s:'arma',i:'staff7',d:'x_st7',atk:54,lv:52,v:[2,3],rng:7,el:'energia'},
 st8:{n:'Cajado da Fênix',s:'arma',i:'staff1',d:'x_st8',atk:70,lv:72,v:[2,3],rng:7,el:'fogo'},
 adaga:{n:'Adaga',s:'arma',ic:'i_x_adaga',i:'adaga',d:'x_adaga',atk:10,lv:1,v:[4]},
 katana:{n:'Katana',s:'arma',ic:'i_x_katana',i:'katana',d:'x_katana',atk:25,lv:17,v:[4]},
 lnoite:{n:'Lâmina da Noite',s:'arma',ic:'i_x_lnoite',i:'lnoite',d:'x_lnoite',atk:43,lv:38,v:[4]},
 lsomb:{n:'Lâmina das Sombras',s:'arma',ic:'i_x_lsomb',i:'lsomb',d:'x_lsomb',atk:75,lv:76,v:[4]},
 cosso:{n:'Cajado de Osso',s:'arma',ic:'i_x_cosso',i:'cosso',d:'x_cosso',atk:10,lv:1,v:[5],rng:5,el:'sombra'},
 cmald:{n:'Cajado Maldito',s:'arma',ic:'i_x_cmald',i:'cmald',d:'x_cmald',atk:22,lv:14,v:[5],rng:5,el:'sombra'},
 ccav:{n:'Cajado da Caveira',s:'arma',ic:'i_x_ccav',i:'ccav',d:'x_ccav',atk:43,lv:38,v:[5],rng:6,el:'sombra'},
 foice:{n:'Foice da Morte',s:'arma',ic:'i_x_foice',i:'foice',d:'x_foice',atk:71,lv:74,v:[5],rng:7,el:'sombra'},
 bastao:{n:'Bastão',s:'arma',ic:'i_x_bastao',i:'bastao',d:'x_bastao',atk:10,lv:1,v:[6]},
 nunca:{n:'Nunchaku',s:'arma',ic:'i_x_nunca',i:'nunca',d:'x_nunca',atk:25,lv:17,v:[6]},
 bastaor:{n:'Bastão do Mestre',s:'arma',ic:'i_x_bastaor',i:'bastaor',d:'x_bastaor',atk:43,lv:38,v:[6]},
 glaive:{n:'Lâmina Dupla',s:'arma',ic:'i_x_glaive',i:'glaive',d:'x_glaive',atk:75,lv:76,v:[6]},
 machg:{n:'Machado de Guerra',s:'arma',ic:'i_x_machg',i:'machg',d:'x_machg',atk:10,lv:1,v:[7]},
 machb:{n:'Machado Pesado',s:'arma',ic:'i_x_machb',i:'machb',d:'x_machb',atk:25,lv:17,v:[7]},
 mache:{n:'Machado do Carrasco',s:'arma',ic:'i_x_mache',i:'mache',d:'x_mache',atk:43,lv:38,v:[7]},
 machs:{n:'Machado de Sangue',s:'arma',ic:'i_x_machs',i:'machs',d:'x_machs',atk:75,lv:76,v:[7]},
 maca:{n:'Maça',s:'arma',ic:'i_x_maca',i:'maca',d:'x_maca',atk:10,lv:1,v:[8]},
 mangual:{n:'Mangual',s:'arma',ic:'i_x_mangual',i:'mangual',d:'x_mangual',atk:25,lv:17,v:[8]},
 mardiv:{n:'Martelo Divino',s:'arma',ic:'i_x_mardiv',i:'mardiv',d:'x_mardiv',atk:43,lv:38,v:[8]},
 marrub:{n:'Maça de Rubi',s:'arma',ic:'i_x_marrub',i:'marrub',d:'x_marrub',atk:75,lv:76,v:[8]},
 pdardo:{n:'Lança-Dardos',s:'arma',ic:'i_x_pdardo',i:'pdardo',d:'x_pdardo',atk:10,lv:1,v:[9],rng:6},
 beng:{n:'Besta de Engrenagem',s:'arma',ic:'i_x_beng',i:'beng',d:'x_beng',atk:24,lv:17,v:[9],rng:6},
 canhao:{n:'Canhão de Mão',s:'arma',ic:'i_x_canhao',i:'canhao',d:'x_canhao',atk:40,lv:38,v:[9],rng:7},
 ltrov:{n:'Arco-Trovão',s:'arma',ic:'i_x_ltrov',i:'ltrov',d:'x_ltrov',atk:67,lv:76,v:[9],rng:7,el:'energia'},
 buck:{n:'Broquel',s:'escudo',i:'buck',d:'s_buck',def:8,lv:1,v:[0,1]},
 sh1:{n:'Escudo de Ferro',s:'escudo',i:'sh1',d:'s_1',def:15,lv:12,v:[0,1]},
 ls2:{n:'Escudo Torre',s:'escudo',i:'ls2',d:'s_l2',def:23,lv:26,v:[0,1]},
 sh3:{n:'Escudo Nobre',s:'escudo',i:'sh3',d:'s_3',def:31,lv:42,v:[0,1]},
 ls3:{n:'Escudo Sagrado',s:'escudo',i:'ls3',d:'s_l3',def:42,lv:65,v:[0,1]},
 bk1:{n:'Livro Velho',s:'escudo',i:'bk1',d:'s_b1',def:4,ml:1,lv:4,v:[2,3]},
 bk2:{n:'Grimório Azul',s:'escudo',i:'bk2',d:'s_b2',def:9,ml:3,lv:24,v:[2,3]},
 bk3:{n:'Grimório de Sangue',s:'escudo',i:'bk3',d:'s_b3',def:15,ml:6,lv:50,v:[2,3]},
 cap:{n:'Chapéu de Couro',s:'cabeça',i:'cap',d:'h_cap',arm:2,lv:1},
 h1:{n:'Elmo de Ferro',s:'cabeça',i:'h1',d:'h_1',arm:5,lv:12,v:[0,1]},
 h5:{n:'Elmo de Aço',s:'cabeça',i:'h5',d:'h_5',arm:8,lv:26,v:[0,1]},
 he2:{n:'Elmo do Capitão',s:'cabeça',i:'he2',d:'h_e2',arm:11,lv:42,v:[0,1]},
 he4:{n:'Elmo Real',s:'cabeça',i:'he4',d:'h_e4',arm:15,lv:62,v:[0,1]},
 hat1:{n:'Chapéu de Mago',s:'cabeça',i:'hat1',d:'h_w1',arm:3,ml:1,lv:12,v:[2,3]},
 hat2:{n:'Chapéu Arcano',s:'cabeça',i:'hat2',d:'h_w2',arm:6,ml:2,lv:30,v:[2,3]},
 hat3:{n:'Chapéu das Estrelas',s:'cabeça',i:'hat3',d:'h_w3',arm:10,ml:4,lv:56,v:[2,3]},
 robe:{n:'Túnica',s:'corpo',i:'robe',d:'b_robe',arm:3,lv:1},
 leath:{n:'Armadura de Couro',s:'corpo',i:'leath',d:'b_leath',arm:6,lv:6,v:[0,1]},
 ring:{n:'Cota de Malha',s:'corpo',i:'ring',d:'b_ring',arm:10,lv:14,v:[0,1]},
 scale:{n:'Armadura de Escamas',s:'corpo',i:'scale',d:'b_scale',arm:15,lv:25,v:[0,1]},
 plate:{n:'Armadura Negra',s:'corpo',i:'plate',d:'b_plate',arm:21,lv:40,v:[0,1]},
 sdrag:{n:'Couro de Dragão',s:'corpo',i:'sdrag',d:'b_sd',arm:27,lv:54},
 gdrag:{n:'Armadura Dourada',s:'corpo',i:'gdrag',d:'b_gd',arm:36,lv:75},
 robeb:{n:'Manto Azul',s:'corpo',i:'robeb',d:'b_robeb',arm:7,ml:1,lv:12,v:[2,3]},
 rober:{n:'Manto de Fogo',s:'corpo',i:'rober',d:'b_rober',arm:12,ml:2,lv:26,v:[2,3]},
 robep:{n:'Manto Astral',s:'corpo',i:'robep',d:'b_robep',arm:18,ml:4,lv:44,v:[2,3]},
 l1:{n:'Calça Azul',s:'pernas',ic:'d_l1',d:'l1',arm:2,lv:4},
 l2:{n:'Calça de Malha',s:'pernas',ic:'d_l2',d:'l2',arm:5,lv:16},
 l3:{n:'Calça de Placas',s:'pernas',ic:'d_l3',d:'l3',arm:9,lv:34},
 l4:{n:'Calça Demoníaca',s:'pernas',ic:'d_l4',d:'l4',arm:15,lv:64},
 boots:{n:'Botas de Couro',s:'pés',i:'boots',d:'bo1',arm:1,lv:2},
 boots2:{n:'Botas Forradas',s:'pés',i:'boots2',d:'bo2',arm:3,spd:6,lv:15},
 boots3:{n:'Sandálias Velozes',s:'pés',i:'boots3',d:'bo3',arm:3,spd:14,lv:32},
 boots4:{n:'Botas do Vento',s:'pés',i:'boots4',d:'bo4',arm:6,spd:22,lv:55},
 ruby:{n:'Anel de Rubi',s:'anel',i:'ruby',hp:40,lv:10},
 tour:{n:'Anel Sombrio',s:'anel',i:'tour',hp:90,crit:4,lv:36},
 am1:{n:'Colar de Esmeralda',s:'colar',i:'am1',hp:25,mp:25,lv:8},
 am2:{n:'Colar Celta',s:'colar',i:'am2',arm:3,mp:70,lv:24},
 am3:{n:'Colar de Rubi',s:'colar',i:'am3',hp:80,crit:3,lv:40},
 am4:{n:'Medalhão do Sol',s:'colar',i:'am4',hp:150,mp:100,crit:5,lv:62},
 hp:{n:'Poção de Vida',i:'hp',st:1,use:'hp',pow:90,p:20,lv:1},
 mp:{n:'Poção de Mana',i:'mp',st:1,use:'mp',pow:80,p:20,lv:1},
 hp2:{n:'Poção de Vida Forte',i:'hp2',st:1,use:'hp',pow:340,p:90,lv:30},
 mp2:{n:'Poção de Mana Forte',i:'mp2',st:1,use:'mp',pow:260,p:90,lv:30},
 meat:{n:'Carne',i:'meat',st:1,use:'food',pow:60,p:6,lv:1},
 apple:{n:'Maçã',i:'apple',st:1,use:'food',pow:30,p:3,lv:1},
 xpot:{n:'Poção de Experiência',i:'xpot',st:1,use:'xp',pow:600,p:900,lv:1},
 scroll:{n:'Pergaminho de Retorno',i:'scroll',st:1,use:'town',p:40,lv:1},
 gem:{n:'Cristal Arcano',i:'gem',st:1,p:120,lv:1,junk:1,d2:'Usado na forja para melhorar itens.'}};
const SLOTS=['cabeça','colar','arma','corpo','escudo','anel','pernas','pés'];
const RAR=[{n:'Comum',c:'#d8d2c2',m:1},{n:'Raro',c:'#58a6ff',m:1.18},{n:'Épico',c:'#c77dff',m:1.4},{n:'Lendário',c:'#ffb020',m:1.7}];
const BAGS=[[28,0],[40,1200],[56,9000],[72,40000]];
// hp, xp, dano, passo (ms), ouro, nível, [ataque à distância: elemento, dano, alcance]
const MON={
 rat:{n:'Ratazana',hp:24,xp:9,dm:7,sp:520,g:5,lv:1},
 bat:{n:'Morcego',hp:28,xp:11,dm:9,sp:320,g:4,lv:2,fly:1},
 roach:{n:'Barata Gigante',hp:20,xp:8,dm:6,sp:440,g:4,lv:1},
 worm:{n:'Verme',hp:42,xp:16,dm:11,sp:700,g:7,lv:4},
 adder:{n:'Víbora',hp:34,xp:15,dm:10,sp:460,g:5,lv:3},
 hog:{n:'Javali',hp:48,xp:20,dm:12,sp:460,g:7,lv:4,food:'meat'},
 wolf:{n:'Lobo',hp:62,xp:28,dm:16,sp:340,g:9,lv:6,food:'meat'},
 spider:{n:'Aranha',hp:50,xp:24,dm:14,sp:400,g:8,lv:5},
 goblin:{n:'Goblin',hp:58,xp:30,dm:16,sp:420,g:14,lv:7},
 bear:{n:'Urso Negro',hp:120,xp:52,dm:25,sp:460,g:14,lv:10,food:'meat'},
 orc:{n:'Orc',hp:100,xp:50,dm:24,sp:440,g:18,lv:10},
 orcw:{n:'Orc Guerreiro',hp:165,xp:88,dm:34,sp:420,g:28,lv:15},
 orcm:{n:'Orc Xamã',hp:130,xp:96,dm:18,sp:480,g:32,lv:17,r:['fogo',34,5]},
 orck:{n:'Orc Cavaleiro',hp:300,xp:175,dm:52,sp:380,g:48,lv:23},
 orcb:{n:'Grumak, Senhor dos Orcs',hp:2400,xp:1900,dm:80,sp:400,g:500,lv:28,boss:1,r:['fogo',75,6]},
 skel:{n:'Esqueleto',hp:75,xp:42,dm:20,sp:480,g:14,lv:9},
 ghoul:{n:'Carniçal',hp:170,xp:98,dm:36,sp:480,g:28,lv:16},
 ghost:{n:'Fantasma',hp:150,xp:110,dm:32,sp:400,g:24,lv:18,fly:1},
 vamp:{n:'Vampiro',hp:400,xp:280,dm:64,sp:360,g:60,lv:29},
 lich:{n:'Necromante',hp:640,xp:540,dm:50,sp:460,g:95,lv:38,r:['terra',85,6]},
 lichb:{n:'Mortgar, o Eterno',hp:5000,xp:5200,dm:110,sp:440,g:1200,lv:46,boss:1,r:['gelo',130,7]},
 frog:{n:'Sapo Gigante',hp:78,xp:38,dm:19,sp:430,g:11,lv:8},
 mocc:{n:'Cobra do Pântano',hp:98,xp:58,dm:26,sp:400,g:14,lv:12},
 naga:{n:'Naga',hp:340,xp:230,dm:54,sp:420,g:55,lv:26,r:['gelo',42,5]},
 hydra:{n:'Hidra',hp:1500,xp:1400,dm:135,sp:400,g:210,lv:50,r:['terra',110,5]},
 redb:{n:'Aranha Vermelha',hp:140,xp:92,dm:34,sp:360,g:24,lv:16},
 tara:{n:'Tarântula',hp:275,xp:180,dm:52,sp:380,g:40,lv:24},
 wspi:{n:'Aranha Lobo',hp:440,xp:310,dm:70,sp:340,g:60,lv:32},
 orbs:{n:'Viúva Astral',hp:4200,xp:4300,dm:115,sp:340,g:1000,lv:42,boss:1,r:['terra',105,6]},
 scor:{n:'Escorpião',hp:125,xp:74,dm:29,sp:420,g:18,lv:14},
 anub:{n:'Guarda de Anúbis',hp:440,xp:340,dm:72,sp:420,g:75,lv:32},
 escor:{n:'Escorpião Imperador',hp:760,xp:620,dm:98,sp:400,g:110,lv:41},
 sphinx:{n:'Esfinge',hp:1200,xp:1100,dm:110,sp:420,g:190,lv:48,r:['energia',115,6]},
 pbear:{n:'Urso Polar',hp:250,xp:160,dm:45,sp:420,g:30,lv:21,food:'meat'},
 ibeast:{n:'Fera de Gelo',hp:400,xp:290,dm:62,sp:380,g:50,lv:30},
 fgiant:{n:'Gigante de Gelo',hp:860,xp:720,dm:104,sp:460,g:130,lv:43},
 idrag:{n:'Dragão de Gelo',hp:2500,xp:2700,dm:165,sp:380,g:380,lv:62,r:['gelo',170,6]},
 drag:{n:'Dragão',hp:1150,xp:980,dm:115,sp:420,g:180,lv:46,r:['fogo',125,6]},
 firg:{n:'Gigante de Fogo',hp:950,xp:800,dm:112,sp:450,g:140,lv:44},
 gdrag:{n:'Dragão Ancião',hp:2300,xp:2400,dm:170,sp:380,g:340,lv:60,r:['fogo',180,7]},
 sdrag:{n:'Tempestor',hp:13000,xp:15000,dm:215,sp:360,g:4000,lv:72,boss:1,r:['energia',230,8]},
 hhound:{n:'Cão Infernal',hp:1050,xp:1080,dm:128,sp:300,g:120,lv:52,r:['fogo',95,4]},
 rdev:{n:'Diabo Rubro',hp:1350,xp:1400,dm:138,sp:380,g:220,lv:56},
 demon:{n:'Demônio',hp:4100,xp:4700,dm:240,sp:360,g:600,lv:74,r:['fogo',240,7]},
 fiend:{n:'Infernus',hp:26000,xp:38000,dm:320,sp:340,g:12000,lv:90,boss:1,r:['fogo',330,8]}};
// t: tipo; m: mana; cd: recarga; k: força
const SP=[
 [{n:'Estocada',ic:'z_sure_blade',t:'strike',lv:1,m:8,cd:1200,k:1.15,r:1,el:'fisico'},{n:'Golpe Bruto',i:'strike',t:'strike',lv:1,m:15,cd:2000,k:1.5,r:1,el:'fisico'},{n:'Giro da Lâmina',i:'spin',t:'area',lv:8,m:35,cd:4000,k:1.25,r:1,el:'fisico'},{n:'Fúria',i:'rage',t:'buff',b:'dmg',lv:14,m:45,cd:20000},{n:'Terremoto',i:'quake',t:'area',lv:28,m:90,cd:7000,k:1.7,r:3,el:'terra'}],
 [{n:'Flecha Rápida',ic:'z_force_lance',t:'strike',lv:1,m:8,cd:1200,k:1.05,r:7,el:'fisico'},{n:'Flecha Certeira',i:'arrow',t:'strike',lv:1,m:18,cd:2000,k:1.5,r:7,el:'fisico'},{n:'Chuva de Flechas',i:'volley',t:'tarea',lv:8,m:40,cd:4000,k:1,r:1,el:'fisico'},{n:'Passo Veloz',i:'haste',t:'buff',b:'spd',lv:14,m:40,cd:16000},{n:'Tempestade Sagrada',i:'holy',t:'tarea',lv:28,m:110,cd:7000,k:1.6,r:2,el:'energia'}],
 [{n:'Faísca',ic:'z_shock',t:'strike',lv:1,m:8,cd:1200,k:1.1,r:6,el:'energia'},{n:'Bola de Fogo',i:'fball',t:'strike',lv:1,m:16,cd:1800,k:1.7,r:6,el:'fogo'},{n:'Onda de Fogo',i:'fwave',t:'wave',lv:8,m:45,cd:4000,k:1.6,r:4,el:'fogo'},{n:'Escudo de Mana',i:'shield',t:'buff',b:'mana',lv:14,m:50,cd:20000},{n:'Inferno',i:'fstorm',t:'area',lv:28,m:180,cd:8000,k:2.7,r:4,el:'fogo'}],
 [{n:'Espinho',ic:'z_sting',t:'strike',lv:1,m:8,cd:1200,k:1.1,r:6,el:'terra'},{n:'Lança de Gelo',i:'ice',t:'strike',lv:1,m:16,cd:1800,k:1.6,r:6,el:'gelo'},{n:'Onda Gélida',i:'iwave',t:'wave',lv:8,m:45,cd:4000,k:1.5,r:4,el:'gelo'},{n:'Casca de Árvore',ic:'z_stoneskin',t:'buff',b:'esc',lv:14,m:50,cd:18000},{n:'Nevasca',i:'istorm',t:'area',lv:28,m:170,cd:8000,k:2.5,r:4,el:'gelo'}],
 [{n:'Shuriken',ic:'z_iron_shot',t:'strike',lv:1,m:8,cd:1200,k:1.05,r:5,el:'fisico'},{n:'Golpe Sombrio',ic:'z_blade_hands',t:'strike',lv:1,m:15,cd:1600,k:1.7,r:1,el:'sombra'},{n:'Chuva de Estrelas Ninja',ic:'z_iron_shot',i:'volley',t:'tarea',lv:8,m:35,cd:4000,k:1.1,r:1,el:'fisico'},{n:'Invisível',ic:'z_invisibility',t:'buff',b:'inv',lv:10,m:40,cd:18000},{n:'Dança das Lâminas',ic:'z_tukimas_dance',t:'area',lv:28,m:80,cd:7000,k:2,r:3,el:'sombra'}],
 [{n:'Osso Afiado',ic:'z_bolt_of_draining',t:'strike',lv:1,m:8,cd:1200,k:1.1,r:6,el:'sombra'},{n:'Toque da Morte',ic:'z_pain',t:'strike',lv:1,m:16,cd:1800,k:1.6,r:6,el:'sombra'},{n:'Chamar Esqueletos',ic:'z_animate_skeleton',t:'servo',h:2,lv:3,m:35,cd:14000,k:.55,el:'fisico'},{n:'Escudo de Ossos',ic:'z_cigotuvis_embrace',t:'buff',b:'mana',lv:14,m:50,cd:20000},{n:'Exército dos Mortos',ic:'z_death_channel',t:'servo',h:5,lv:28,m:150,cd:26000,k:.7,el:'fisico'}],
 [{n:'Chute Rápido',ic:'z_infusion',t:'strike',lv:1,m:8,cd:1200,k:1.15,r:1,el:'fisico'},{n:'Soco de Ferro',ic:'z_stoneskin',t:'strike',lv:1,m:15,cd:1500,k:1.6,r:1,el:'fisico'},{n:'Combo de Socos',ic:'z_infusion',t:'multi',h:4,lv:8,m:35,cd:4500,k:.65,r:2,el:'fisico'},{n:'Concentração',ic:'z_inner_flame',t:'buff',b:'dmg',lv:14,m:40,cd:16000},{n:'Onda de Energia',ic:'z_dazzling_spray',t:'wave',lv:28,m:90,cd:7000,k:2.1,r:5,el:'energia'}],
 [{n:'Cabeçada',ic:'z_stoneskin',t:'strike',lv:1,m:8,cd:1200,k:1.25,r:1,el:'fisico'},{n:'Machadada',i:'strike',t:'strike',lv:1,m:12,cd:2000,k:1.8,r:1,el:'fisico'},{n:'Redemoinho',i:'spin',t:'area',lv:8,m:28,cd:4000,k:1.4,r:1,el:'fisico'},{n:'Fúria Bárbara',i:'rage',t:'buff',b:'dmg',lv:14,m:36,cd:18000},{n:'Salto Esmagador',ic:'z_ledas_liquefaction',t:'dash',lv:28,m:70,cd:7000,k:2.8,r:7,el:'terra'}],
 [{n:'Raio de Luz',ic:'z_searing_ray',t:'strike',lv:1,m:8,cd:1200,k:1.05,r:4,el:'sol'},{n:'Martelo de Luz',i:'holy',t:'strike',lv:1,m:15,cd:2000,k:1.55,r:1,el:'sol'},{n:'Luz Sagrada',ic:'z_ring_of_flames',t:'area',lv:8,m:40,cd:4200,k:1.2,r:2,el:'sol'},{n:'Bênção',ic:'z_haste',i:'haste',t:'bless',lv:14,m:55,cd:30000},{n:'Julgamento',ic:'z_searing_ray',t:'tarea',lv:28,m:110,cd:7000,k:2,r:2,el:'sol'}],
 [{n:'Parafuso',ic:'z_sandblast',t:'strike',lv:1,m:8,cd:1200,k:1.05,r:7,el:'fisico'},{n:'Tiro Certeiro',ic:'z_iron_shot',t:'strike',lv:1,m:18,cd:2000,k:1.5,r:7,el:'fisico'},{n:'Montar Robô',ic:'z_spellforged_servitor',t:'torre',h:1,lv:3,m:40,cd:12000,k:.5,el:'energia'},{n:'Óleo nas Botas',i:'haste',t:'buff',b:'spd',lv:14,m:40,cd:16000},{n:'Bomba',ic:'z_fireball',t:'tarea',lv:28,m:110,cd:7000,k:2,r:2,el:'fogo'}]];
const STAFF={sombra:{n:'Alma Penada',ic:'z_haunt',t:'area',r:2,k:1.6},fogo:{n:'Chuva de Fogo',i:'fstorm',t:'tarea',r:2,k:1.5},gelo:{n:'Explosão de Gelo',i:'istorm',t:'area',r:2,k:1.6},energia:{n:'Relâmpago',i:'bolt',t:'wave',r:5,k:1.4},terra:{n:'Nuvem Venenosa',i:'poison',t:'tarea',r:2,k:1.45}};

// jeito de se mexer: h pessoa, b bicho de quatro patas, s rastejante, f voador, r de manto
const MOVE={};for(const[t,l]of[['i','roach spider redb tara wspi orbs scor escor'],['b','rat hog wolf bear frog sphinx pbear ibeast idrag drag gdrag sdrag hydra hhound'],['s','worm adder mocc naga'],['f','bat ghost drac'],['r','orcm orcb vamp lich lichb']])for(const k of l.split(' '))MOVE[k]=t;
// roupas da loja: k corpo, h cabeça, l calça, c capa ou asas; b: bônus em % (vida, dano, defesa, velocidade)
const SKINS={
 monge:{n:'Monge Azul',p:35,k:'k_monge',r:1},ninja:{n:'Ninja da Noite',p:40,k:'k_ninja',h:'kh_ninja',l:'kl_ninja',c:'cl_black'},bobo:{n:'Bobo da Corte',p:45,k:'k_bobo',h:'kh_bobo'},pirata:{n:'Pirata do Mar Azul',p:50,k:'k_pirata',h:'kh_pirata'},
 real:{n:'Nobreza Real',p:80,k:'k_real',h:'kh_real',c:'cl_red',r:1},fant:{n:'Espírito da Neve',p:100,k:'k_fant',h:'kh_fant',c:'cl_white',r:1},gelo:{n:'Paladino de Gelo',p:150,k:'k_gelo',h:'kh_gelo',c:'cl_blue'},sol:{n:'Guardião Solar',p:220,k:'k_sol',h:'kh_sol',c:'cl_yellow'},roxo:{n:'Dracônico Sombrio',p:300,k:'k_roxo',h:'kh_roxo',c:'cl_magenta'},
 punho:{n:'Punho Dracônico',job:1,p:40,k:'kj_monk',as:1.3,b:{hp:15,dmg:10,arm:10,spd:20}},
 couraca:{n:'Couraça de Escamas',job:1,p:60,k:'kj_knight',b:{hp:45,dmg:10,arm:70,spd:0}},
 zelote:{n:'Zelote da Vida',job:1,p:80,k:'kj_zealot',ex:{re:.012},b:{hp:35,dmg:15,arm:25,spd:0}},
 rito:{n:'Manto do Rito Verde',job:1,p:100,k:'kj_caller',ex:{xp:.25,ouro:.25},b:{hp:20,dmg:20,arm:15,spd:10}},
 forma:{n:'Mutante Arcano',job:1,p:120,k:'kj_shifter',b:{hp:20,dmg:30,arm:15,spd:35,crit:12}},
 aniq:{n:'Aniquilador',job:1,p:150,k:'kj_annihilator',pw:{n:'Orbe Aniquilador',ic:'z_orb_of_destruction',t:'chain',r:7,h:6,k:2.8,el:'energia'},b:{hp:30,dmg:45,arm:25,spd:10,mp:50}},
 incen:{n:'Incendiário',job:1,p:200,k:'kj_scorcher',pw:{n:'Mãos em Chamas',ic:'z_inner_flame',t:'area',r:4,k:3.4,el:'fogo'},b:{hp:40,dmg:52,arm:35,spd:15,crit:6}},
 punho2:{n:'Mestre do Vento',job:1,p:50,k:'kj2_monk',as:1.35,b:{hp:20,dmg:15,arm:10,spd:25}},
 cavd:{n:'Cavaleiro Dracônico',job:1,p:80,k:'kj2_knight',b:{hp:55,dmg:15,arm:80,spd:0}},
 sacer:{n:'Sacerdote do Dragão Azul',job:1,p:100,k:'kj2_zealot',ex:{re:.015},b:{hp:45,dmg:20,arm:30,spd:5,mp:25}},
 cacat:{n:'Caçador de Tesouros',job:1,p:130,k:'kj2_caller',ex:{xp:.35,ouro:.35},b:{hp:25,dmg:25,arm:20,spd:15}},
 metam:{n:'Metamorfo Astral',job:1,p:150,k:'kj2_shifter',b:{hp:25,dmg:38,arm:20,spd:40,crit:15}},
 arquim:{n:'Arquimago Esmeralda',job:1,p:200,k:'kj2_annihilator',pw:{n:'Orbe Esmeralda',ic:'z_orb_of_destruction',t:'chain',r:7,h:7,k:3,el:'terra'},b:{hp:35,dmg:50,arm:30,spd:10,mp:60}},
 vulcao:{n:'Senhor do Vulcão',job:1,p:250,k:'kj2_scorcher',pw:{n:'Erupção',ic:'z_inner_flame',t:'area',r:5,k:3.6,el:'fogo'},b:{hp:45,dmg:56,arm:40,spd:15,crit:8}},
 dragao:{n:'Imperador Dragão',voa:1,p:5000,k:'k_drag',h:'kh_drag',c:'kw_drag',b:{hp:60,dmg:60,arm:50,spd:25},aura:1},
 ouro:{n:'Armadura do Rei Sol',voa:1,p:10000,k:'k_ouro',h:'kh_ouro',l:'kl_ouro',f:'kb_ouro',c:'kw_ouro',b:{hp:900,dmg:500,arm:150,spd:20},run:.9,as:2.5,size:1.25,gold:1}};
const BREATH9={n:'Fogão das Nove Cabeças',i:'breath',t:'wave',r:14,k:16,el:'fogo'},BREATH3={n:'Sopro Triplo',i:'breath',t:'wave',r:9,k:7.5,el:'fogo'},PODER={14:{n:'Noite Eterna',ic:'z_darkness',t:'area',r:5,k:4.4,el:'sombra',ult:1},15:{n:'Sopro da Morte',ic:'z_corpse_rot',i:'poison',t:'wave',r:8,k:4.8,el:'sombra'},16:{n:'Tempestade Viva',ic:'z_tornado',t:'chain',r:7,h:8,k:3.2,el:'energia'},17:{n:'Terremoto Gigante',ic:'z_shatter',t:'area',r:5,k:4.4,el:'terra',ult:1},18:{n:'Luz Divina',ic:'z_dazzling_spray',t:'reap',r:5,k:4,el:'sol'},19:{n:'Mil Foguetes',ic:'z_fireball',t:'multi',r:8,h:10,k:1.1,el:'fogo'},20:{n:'Raio do Titã',ic:'z_chain_lightning',t:'chain',r:7,h:7,k:3.6,el:'energia'},21:{n:'Tempestade do Deserto',ic:'z_sandblast',t:'rain',r:3,h:7,k:1.5,el:'terra'},22:{n:'Tsunami',ic:'z_ozocubus_refrigeration',t:'wave',r:8,k:4.8,el:'gelo'},23:{n:'Raízes do Mundo',ic:'z_summon_forest',t:'reap',r:5,k:4,el:'terra'}},skPw=()=>S.skin=='dragao'?BREATH:SKINS[S.skin]&&SKINS[S.skin].pw||null,soproDe=()=>S&&S.rc?S.rc[0]==24?(BREATH9.el=COLEL[S.rc[1]]||'fogo',BREATH9):S.rc[0]==7?BREATH3:S.rc[0]==3?BREATH:PODER[S.rc[0]]||null:null;
const BREATH={n:'Sopro do Dragão',i:'breath',t:'wave',r:6,k:3.2,el:'fogo'};
const GEMS=[[10,1000],[100,9000],[1000,80000]];
const MAXLV=100000;
// as classes novas herdam as peças da classe parecida
for(const k in ITEMS){const v=ITEMS[k].v;if(v&&v[0]<4)HER.forEach((h,c)=>{if(c>3&&v.includes(h)&&!v.includes(c))v.push(c)})}
// ---------- masmorras do nível 100 ao 50.000: monstros e itens criados a partir dos que já existem
const TIER=[{n:'Ancestral',lv:110,c:'#4fd0ff'},{n:'Abissal',lv:340,c:'#b03cff'},{n:'Celestial',lv:900,c:'#ffe066'},{n:'Primordial',lv:1850,c:'#ff3355'},{n:'Eterno',lv:3100,c:'#7dffb0'},{n:'Cósmico',lv:4500,c:'#6a8cff'},{n:'Divino',lv:6200,c:'#fff2b0'},{n:'Infinito',lv:8200,c:'#ff7de9'},{n:'Astral',lv:10400,c:'#8affff'},{n:'Quântico',lv:16500,c:'#c6ff4a'},{n:'Místico',lv:25500,c:'#ff9a4a'},{n:'Supremo',lv:37500,c:'#ff4a6e'},{n:'Esquecido',lv:50500,c:'#9fd0c0'},{n:'Dimensional',lv:62500,c:'#7a5cff'},{n:'Solar',lv:75000,c:'#ffb52a'},{n:'Absoluto',lv:87500,c:'#ffffff'}];
const DEEP=[[['anub',120,1],['wspi',145,.9],['sphinx',175,1.1],['gdrag',215,1.2],['lich',250,.9],['orbs',280,1,'Rainha Ancestral']],
 [['rdev',360,1],['hhound',430,.9],['hydra',510,1.2],['demon',620,1.2],['vamp',700,.9],['fiend',820,1,'Senhor do Abismo']],
 [['ibeast',950,1],['fgiant',1100,1.1],['ghost',1250,.8],['idrag',1400,1.2],['sphinx',1550,1.1],['sdrag',1750,1,'Tempestade Celestial']],
 [['orck',1900,1],['firg',2100,1.1],['gdrag',2300,1.2],['demon',2550,1.2],['lich',2750,.9],['fiend',2950,1.2,'Deus Dragão Primordial']],
 [['hydra',3150,1],['ibeast',3400,1.1],['sphinx',3650,1.1],['idrag',3900,1.2],['wspi',4150,.9],['gdrag',4400,1.1,'Guardião Eterno']],
 [['ghost',4600,.8],['demon',4900,1.2],['vamp',5200,.9],['fgiant',5500,1.2],['hydra',5800,1.1],['sdrag',6100,1.1,'Devorador de Estrelas']],
 [['anub',6300,1],['sphinx',6650,1.1],['firg',7000,1.2],['gdrag',7400,1.2],['idrag',7750,1.1],['lich',8100,1.1,'Juiz Divino']],
 [['rdev',8300,1],['hhound',8650,.9],['demon',9000,1.2],['lich',9350,1],['gdrag',9700,1.2],['fiend',10000,1.3,'Rei do Infinito']],
 [['wspi',10500,1],['ghost',11500,.9],['idrag',12700,1.2],['sphinx',14000,1.1],['fgiant',15200,1.2],['sdrag',16500,1.2,'Rainha das Estrelas']],
 [['orbs',16800,1],['vamp',18300,1],['hydra',20000,1.2],['demon',22000,1.2],['firg',23800,1.2],['gdrag',25500,1.2,'Senhor do Tempo']],
 [['hhound',26000,1],['anub',28300,1.1],['ibeast',30800,1.1],['lich',33200,1.1],['idrag',35500,1.2],['fiend',37500,1.3,'Pesadelo Eterno']],
 [['rdev',38000,1],['sphinx',40500,1.1],['hydra',43000,1.2],['demon',45500,1.2],['gdrag',48000,1.2],['sdrag',50000,1.4,'Imperador Supremo']],
 [['ghoul',51000,1],['skel',53500,1],['vamp',56000,1],['lich',58500,1.1],['orbs',61000,1.1],['lichb',62500,1.4,'Rei Esquecido']],
 [['ghost',63500,.9],['wspi',66000,1],['naga',68500,1.1],['hydra',71000,1.2],['idrag',73500,1.2],['orbs',75000,1.4,'Tecelã das Dimensões']],
 [['scor',76000,1],['anub',78500,1.1],['sphinx',81000,1.1],['firg',83500,1.2],['gdrag',86000,1.2],['fiend',87500,1.4,'Senhor do Sol Negro']],
 [['demon',88500,1.1],['hhound',91000,1],['idrag',93500,1.2],['sdrag',96000,1.2],['gdrag',98500,1.3],['fiend',100000,1.6,'O Absoluto']]];
DEEP.forEach((l,t)=>l.forEach(([k,lv,w,boss])=>{const b=MON[k],f=lv/75,dm=Math.round(2.4*lv*w*(boss?1.35:1)),id=k+'_'+(t+1);
 MON[id]={n:boss||`${b.n} ${TIER[t].n}`,sp_:boss&&t==3?'gdrag':k,hp:Math.round(42*lv*Math.pow(f,.15)*w*(boss?9:1)),xp:Math.round(4200*Math.pow(f,1.3)*w*(boss?9:1)*(t>3?lv/2900:1)*(t>7?8:1)*(t>11?3:1)),dm,sp:Math.max(300,b.sp-30),g:Math.round(lv*5*(boss?12:1)),lv,tc:TIER[t].c,t:t+1};if(b.r)MON[id].r=[b.r[0],Math.round(dm*.95),b.r[2]];if(b.fly)MON[id].fly=1;if(boss)MON[id].boss=1;MOVE[id]=MOVE[MON[id].sp_]}));
{const base=['tsword3','arb3','st7','st8','ls3','bk3','he4','hat3','gdrag','robep','l4','boots4','tour','am4','lsomb','foice','glaive','machs','marrub','ltrov'];
 TIER.forEach((T,t)=>base.forEach((k,j)=>{const b=ITEMS[k],lv=Math.min(t>11?99500:t>7?49500:9900,T.lv+j*Math.round(T.lv*(t>3?.016:.03))),m=lv/75*1.05,o={...b,n:`${b.n} ${T.n}`,lv,tc:T.c};for(const a of['atk','def','arm','hp','mp'])if(b[a])o[a]=Math.round(b[a]*m);if(b.ml)o.ml=Math.round(b.ml*Math.pow(m,.55)*1.6);if(b.crit)o.crit=b.crit+(Math.min(t,7)+1)*3;ITEMS[k+'_'+(t+1)]=o}))}
// ---------- missões: cada criatura tem uma sequência de caçadas; os feitos contam sozinhos
const ROMA=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'],MISS=[];
for(const k in MON){const m=MON[k],q0=m.boss?1:Math.max(10,Math.min(40,Math.round(10+m.lv*.35)));(m.boss?[1,3,8]:[1,2,4,8,15]).forEach((x,r)=>MISS.push({id:k+'.'+r,k,q:q0*x,r,lv:m.lv,last:r==(m.boss?2:4)}))}
MISS.sort((a,b)=>a.lv-b.lv||a.r-b.r);const MISSI=Object.fromEntries(MISS.map(m=>[m.id,m]));
const FEITOS=[];for(const[s,n,l]of[['lvl','Chegar ao nível $',[10,20,30,50,75,100,150,200,300,400,500,750,1000,1500,2000,2500,3000,4000,5000,6000,7000,8000,9000,10000,15000,20000,25000,30000,40000,50000,60000,70000,80000,90000,100000]],['kills','Derrotar $ criaturas',[50,200,500,1000,2500,5000,10000,25000,50000,100000]],['boss','Derrotar $ chefes',[1,5,20,50,100,300,1000]],['ouro','Juntar $ de ouro em caçadas',[1e3,1e4,1e5,1e6,1e7,1e8]],['raro','Achar $ itens raros ou melhores',[5,25,100,300,1000]],['lend','Achar $ itens lendários',[1,5,20,50,150]],['forja','Melhorar $ itens na forja',[5,25,100,300]],['vis','Descobrir $ lugares',[2,4,6,8,10,14,18]]])l.forEach((q,i)=>FEITOS.push({id:s+'.'+i,s,n,q,g:Math.min(40000,Math.round(5*Math.pow(1.7,i)))}));
// ---------- status: 3 pontos por nível
const PTS=[['f','Força','+0,35 de dano nos ataques','gsword'],['v','Vitalidade','+5 de vida','hp'],['i','Inteligência','+10 de mana e magias mais fortes','mp'],['a','Agilidade','Mais velocidade e crítico','boots4'],['d','Defesa','+0,3 de armadura','sh3']];
const SOLPOW={n:'Explosão Solar',ic:'z_orb_of_destruction',i:'fstorm',t:'area',r:5,k:4.5,el:'sol',ult:1};
// ---------- auras do nome: cores que se movem
const AURAS={1:{n:'Ouro Real',c:['#fff6c0','#ffd23a','#ff9d00','#ffd23a']},2:{n:'Arco-íris',c:['#ff4b4b','#ffb02e','#ffff4d','#4dff6a','#4dc3ff','#b06bff']},3:{n:'Fogo',c:['#fff2a0','#ffb01f','#ff5a1f','#ff2a10']},4:{n:'Gelo',c:['#ffffff','#9fe8ff','#3fb0ff','#9fe8ff']},5:{n:'Sombria',c:['#e9b0ff','#b03cff','#6a14c8','#ff4bd8']},6:{n:'Esmeralda',c:['#e0ffd0','#4dff8a','#00c060','#4dff8a']}};
// chefe do mundo
MON.mundo={n:'Colosso do Eclipse',sp_:'fgiant',hp:24000,xp:0,dm:10,sp:620,g:0,lv:500,boss:1,tc:'#7a5aff',r:['energia',10,7],esc:3};MOVE.mundo=MOVE.fgiant;
// modelos de personagem: 3 por classe. b roupa, k cabeça, l pernas, f botas, c capa, w e s arma e escudo da vitrine
const MODELOS=[{"n":"Cavaleiro Real","x":0,"l":"d_z_legs_leg_armour02","f":"d_z_boots_middle_gray","b":"d_z_body_half_plate","h":"d_z_hair_brown1","c":"d_z_cloak_red","w":"d_z_hand1_long_sword_slant2","s":"d_z_hand2_shield_knight_rw"},{"n":"Viking","x":0,"l":"d_z_legs_pants_brown","f":"d_z_boots_middle_brown3","b":"d_z_body_leather_heavy","h":"d_z_hair_brown2","k":"d_z_head_viking_gold","c":"d_z_cloak_brown","w":"d_z_hand1_axe_double","s":"d_z_hand2_buckler_round"},{"n":"Paladino","x":1,"l":"d_z_legs_leg_armour04","f":"d_z_boots_blue_gold","b":"d_z_body_armour_blue_gold","h":"d_z_hair_fem_yellow","c":"d_z_cloak_white","w":"d_z_hand1_broadsword","s":"d_z_hand2_shield_knight_blue"},{"n":"Arqueiro da Mata","x":0,"l":"d_z_legs_trouser_green","f":"d_z_boots_middle_brown","b":"d_z_body_leather_green","h":"d_z_hair_brown1","k":"d_z_head_hood_green","c":"d_z_cloak_brown","w":"d_z_hand1_great_bow"},{"n":"Caçadora","x":1,"l":"d_z_legs_pants_brown","f":"d_z_boots_middle_brown2","b":"d_z_body_jacket2","h":"d_z_hair_fem_red","k":"d_z_head_feather_green","c":"d_z_cloak_yellow","w":"d_z_hand1_bow_two"},{"n":"Sombra","x":0,"l":"d_z_legs_pants_black","f":"d_z_boots_mesh_black","b":"d_z_body_shirt_black","h":"d_z_hair_fem_black","k":"d_z_head_hood_black2","c":"d_z_cloak_black","w":"d_z_hand1_bow_three"},{"n":"Mago de Fogo","x":0,"f":"d_z_boots_middle_brown","b":"d_z_body_robe_red_gold","h":"d_z_hair_brown2","k":"d_z_head_wizard_red","c":"d_z_cloak_red","w":"d_z_hand1_staff_ruby"},{"n":"Maga Real","x":1,"f":"d_z_boots_middle_purple","b":"d_z_body_robe_blue_white","h":"d_z_hair_fem_yellow","k":"d_z_head_wizard_blue","c":"d_z_cloak_blue","w":"d_z_hand1_staff_mage"},{"n":"Bruxo Sombrio","x":0,"f":"d_z_boots_mesh_black","b":"d_z_body_robe_black_gold","h":"d_z_hair_fem_black","k":"d_z_head_hood_red2","c":"d_z_cloak_black","w":"d_z_hand1_staff_skull"},{"n":"Druida da Mata","x":0,"f":"d_z_boots_middle_brown","b":"d_z_body_robe_green_gold","h":"d_z_hair_brown1","k":"d_z_head_hood_green2","w":"d_z_hand1_staff_organic"},{"n":"Curandeira","x":1,"f":"d_z_boots_mesh_white","b":"d_z_body_robe_white_green","h":"d_z_hair_fem_white","k":"d_z_head_band_yellow","c":"d_z_cloak_white","w":"d_z_hand1_staff_ring_blue"},{"n":"Xamã do Urso","x":0,"l":"d_z_legs_pants_short_brown","f":"d_z_boots_middle_brown3","b":"d_z_body_animal_skin","h":"d_z_hair_brown2","k":"d_z_head_bear","c":"d_z_cloak_dragonskin","w":"d_z_hand1_staff_fork"},{"n":"Ninja das Sombras","x":0,"l":"d_z_legs_pants_black","f":"d_z_boots_mesh_black","b":"d_z_body_shirt_black","k":"d_z_head_ninja_black","c":"d_z_cloak_black","w":"d_z_hand1_katana_slant"},{"n":"Kunoichi","x":1,"l":"d_z_legs_pants_red","f":"d_z_boots_mesh_red","b":"d_z_body_leather_red","k":"d_z_head_band_red","c":"d_z_cloak_red","w":"d_z_hand1_short_sword_slant2"},{"n":"Assassino","x":0,"l":"d_z_legs_pants_darkgreen","f":"d_z_boots_middle_green","b":"d_z_body_shirt_black_and_cloth","k":"d_z_head_hood_gray","c":"d_z_cloak_gray","w":"d_z_hand1_dagger_slant"},{"n":"Senhor dos Ossos","x":0,"f":"d_z_boots_mesh_black","b":"d_z_body_robe_black_red","k":"d_z_head_hood_black2","c":"d_z_cloak_black","w":"d_z_hand1_staff_skull"},{"n":"Bruxa da Noite","x":1,"f":"d_z_boots_middle_purple","b":"d_z_body_robe_of_night","k":"d_z_head_wizard_purple","c":"d_z_cloak_magenta","w":"d_z_hand1_staff_evil"},{"n":"Ceifador","x":0,"f":"d_z_boots_mesh_black","b":"d_z_body_robe_black_hood","k":"d_z_head_hood_gray","c":"d_z_cloak_gray","w":"d_z_hand1_scythe_slant"},{"n":"Monge do Punho","x":0,"l":"d_z_legs_pants_brown","f":"d_z_boots_middle_brown3","b":"d_z_body_karate2","k":"d_z_head_band_red","w":"d_z_hand1_quarterstaff"},{"n":"Monge Azul","x":0,"l":"d_z_legs_pants_blue","f":"d_z_boots_mesh_blue","b":"d_z_body_monk_blue","w":"d_z_hand1_quarterstaff2"},{"n":"Lutadora","x":1,"l":"d_z_legs_pants_l_white","f":"d_z_boots_mesh_white","b":"d_z_body_karate","k":"d_z_head_band_blue","w":"d_z_hand1_nunchaku"},{"n":"Bárbaro do Norte","x":0,"l":"d_z_legs_pants_brown","f":"d_z_boots_middle_brown3","b":"d_z_body_animal_skin","k":"d_z_head_viking_brown1","w":"d_z_hand1_axe_executioner"},{"n":"Guerreira Fera","x":1,"l":"d_z_legs_pants_short_darkbrown","f":"d_z_boots_middle_brown2","b":"d_z_body_leather_short","k":"d_z_head_bear","c":"d_z_cloak_dragonskin","w":"d_z_hand1_battleaxe"},{"n":"Berserker","x":0,"l":"d_z_legs_loincloth_red","f":"d_z_boots_middle_brown","b":"d_z_body_leather_stud","k":"d_z_head_horned","c":"d_z_cloak_red","w":"d_z_hand1_axe_blood"},{"n":"Paladino da Luz","x":0,"l":"d_z_legs_leg_armour02","f":"d_z_boots_middle_gray","b":"d_z_body_plate_and_cloth","c":"d_z_cloak_white","w":"d_z_hand1_great_mace","s":"d_z_hand2_shield_knight_rw"},{"n":"Cavaleira Santa","x":1,"l":"d_z_legs_leg_armour04","f":"d_z_boots_middle_gold","b":"d_z_body_armour_blue_gold","k":"d_z_head_crown_gold2","c":"d_z_cloak_yellow","w":"d_z_hand1_mace","s":"d_z_hand2_lshield_gold"},{"n":"Templário","x":0,"l":"d_z_legs_leg_armour01","f":"d_z_boots_middle_gray","b":"d_z_body_robe_white_red","k":"d_z_head_full_gold","c":"d_z_cloak_red","w":"d_z_hand1_flail_ball","s":"d_z_hand2_shield_kite1"},{"n":"Inventor","x":0,"l":"d_z_legs_pants_blue","f":"d_z_boots_middle_brown3","b":"d_z_body_leather_jacket","k":"d_z_head_cap_black1","w":"d_z_hand1_hand_crossbow"},{"n":"Engenheira","x":1,"l":"d_z_legs_pants_orange","f":"d_z_boots_middle_ybrown","b":"d_z_body_jacket3","k":"d_z_head_bandana_ybrown","w":"d_z_hand1_arbalest"},{"n":"Mecânico","x":0,"l":"d_z_legs_pants16","f":"d_z_boots_middle_brown","b":"d_z_body_susp_black","k":"d_z_head_straw","w":"d_z_hand1_arbalest_four"}];
// raças para começar: 0 Humano e 2 Dracônico. As outras são evoluções do nível 100, uma para cada classe
const CORDR=[['Vermelho','#e03020'],['Verde','#2f9f3a'],['Dourado','#e0b040'],['Gelo','#8fd0e0'],['Negro','#444'],['Roxo','#9030b0']],EVONV=100,EVONV2=200,EVONV3=1000;
const RACAS=[{n:'Humano',d:'Aprende rápido: +10% de experiência'},{n:'Sereia',evo:1,q:'Cauda',d:'Nada pela água, tem +25% de mana, +15% de dano e nada muito rápido',cores:[['Azul','#2f8fe8'],['Turquesa','#16c0a8'],['Rosa','#f05aa8'],['Roxa','#9a5af0'],['Verde','#4fbf3a'],['Dourada','#e8b02a']]},{n:'Dracônico',q:'Escamas',d:'Sangue de dragão: +10% de vida e +5% de dano',cores:CORDR},{n:'Dragão puro',evo:1,q:'Escamas',d:'Enorme, voa e cospe fogo na tecla 6. Tem +20% de vida e +20% de dano',cores:[...CORDR.slice(0,3),['Branco','#e8f0ff'],...CORDR.slice(4)]},{n:'Minotauro',evo:1,q:'Pelo',d:'Força bruta: +35% de vida, +15% de dano e +20% de armadura',cores:[['Castanho',''],['Avermelhado','']]},{n:'Centauro',evo:1,q:'Pelo',d:'Galopa: 30% mais rápido, +15% de dano e +10% de vida',cores:[['Castanho',''],['Escuro',''],['Claro',''],['Cinza',''],['Branco','']]},{n:'Naga',evo:1,q:'Cauda',d:'Metade serpente: +20% de vida, +20% de mana e recupera vida sem parar',cores:[['Verde',''],['Verde-claro',''],['Vermelha',''],['Azul',''],['Musgo','']]},{n:'Dragão de três cabeças',evo:2,q:'Escamas',d:'O mais forte de todos! Não voa, mas solta três sopros de fogo enormes na tecla 6. Tem +70% de vida, dano 2,5 vezes maior, todos os ataques alcançam mais longe e +35% de armadura',cores:[['Azul',''],['Cinza',''],['Vermelho',''],['Roxo','']]},
 {n:'Sombra Viva',evo:1,d:'Feita de escuridão: 15% mais rápida, +25% de dano e +10% de vida'},
 {n:'Mago Caveira',evo:1,d:'Não teme a morte: +30% de mana, +20% de dano e +15% de vida'},
 {n:'Tigre Guerreiro',evo:1,d:'Garras velozes: 15% mais rápido, +20% de dano e +20% de vida'},
 {n:'Ogro',evo:1,d:'Um muro de músculos: +45% de vida e +20% de dano'},
 {n:'Anjo',evo:1,voa:1,d:'Tem asas e voa! +25% de vida, +20% de mana e +15% de armadura'},
 {n:'Robô de Guerra',evo:1,d:'Todo de metal: +35% de armadura, +25% de vida e +15% de dano'},
 {n:'Rei das Sombras',evo:2,d:'20% mais rápido, dano quase 2 vezes maior e +45% de vida. Tecla 6: Noite Eterna'},
 {n:'Dragão de Ossos',evo:2,voa:1,d:'Voa! +65% de dano, +50% de mana e +55% de vida. Tecla 6: Sopro da Morte'},
 {n:'Espírito do Trovão',evo:2,d:'25% mais rápido, +75% de dano e +50% de vida. Tecla 6: Tempestade Viva'},
 {n:'Gigante de Duas Cabeças',evo:2,d:'O dobro de vida, +70% de dano e +30% de armadura. Tecla 6: Terremoto Gigante'},
 {n:'Arcanjo de Ouro',evo:2,voa:1,d:'Voa! +65% de vida, +55% de dano e +40% de armadura. Tecla 6: Luz Divina, que fere e cura'},
 {n:'Gigante de Ferro',evo:2,d:'+70% de armadura, +75% de vida e +55% de dano. Tecla 6: Mil Foguetes'},
 {n:'Titã',evo:2,d:'+85% de vida, +65% de dano e +45% de armadura. Tecla 6: Raio do Titã'},
 {n:'Esfinge',evo:2,voa:1,d:'Voa e corre 25% mais rápido! +75% de dano e +50% de vida. Tecla 6: Tempestade do Deserto'},
 {n:'Imperador do Mar',evo:2,q:'Cauda',d:'Nada pela água, tem +60% de mana, +75% de dano e +50% de vida. Tecla 6: Tsunami',cores:[]},
 {n:'Guardião da Floresta',evo:2,d:'Uma árvore gigante! +75% de vida, +50% de dano e recupera vida sem parar. Tecla 6: Raízes do Mundo'},
 {n:'Hidra Colossal',evo:3,voa:1,q:'Modelo',d:'O MAIOR de todos! Nove cabeças, voa e cospe o Fogão das Nove Cabeças na tecla 6. Vida 5 vezes maior, dano 8 vezes maior, 3 vezes mais armadura e se cura sozinha',cores:[['Fogo','#dc3c14'],['Gelo','#4ea0dc'],['Veneno','#34a83a'],['Trovão','#9444e0'],['Ossos','#bcb69c'],['Imperador de Ouro','#f0b428'],['Sombras','#483a6c'],['Cristal','#3ccfb8']]}];RACAS[22].cores=RACAS[1].cores;
const EVO1=[4,5,1,6,8,9,10,11,12,13],EVO2=[20,21,22,23,14,15,16,17,18,19],evoDe=(base,voc)=>base==2?3:EVO1[voc];
// de qual forma para qual: 100 -> 200 e de volta
const evo2De=r=>r==3?7:EVO2[EVO1.indexOf(r)],evo1De=r=>r==7?3:EVO1[EVO2.indexOf(r)],nivEvo=r=>RACAS[r].evo==3?EVONV3:RACAS[r].evo==2?EVONV2:RACAS[r].evo?EVONV:0;
// formas de corpo inteiro: ty jeito de mexer, tam tamanho, p peito, h cabeças, mao onde segura a arma, v tamanho na lista
const FORMA={8:{k:'sombra',ty:'f',tam:1.2},9:{k:'lich',ty:'r',tam:1.2,p:[10,8,12,12],h:[[14.5,3,8]]},10:{k:'tigre',ty:'r',tam:1.25,p:[9,8,14,12],h:[[15.5,3,9]],mao:[5,17]},11:{k:'ogro',ty:'h',tam:1.35,p:[9,9,14,12],h:[[16,3,10]],mao:[4,17]},12:{k:'anjo',ty:'anjo',tam:1.25,p:[10,8,12,13],h:[[16,3,9]],mao:[7,17]},13:{k:'robo',ty:'h',tam:1.3,p:[9,8,13,11],h:[[16,3,9]],mao:[5,12]},
 14:{k:'reisombra',ty:'f',tam:1.75},15:{k:'ossos',ty:'drg',tam:1.85},16:{k:'trovao',ty:'h',tam:1.75},17:{k:'ogro2',ty:'h',tam:1.85,p:[9,9,14,12],h:[[12.3,3.5,8],[19.6,3.5,8]],mao:[4,17]},18:{k:'arcanjo',ty:'anjo',tam:1.7,p:[9,8,14,13],h:[[16,3,9]],mao:[7,17]},19:{k:'ferro',ty:'h',tam:1.85,p:[8,8,16,12],h:[[14.5,3,10]],mao:[3,20]},20:{k:'tita',ty:'h',tam:1.85,p:[9,9,14,12],h:[[15,3.5,10]]},21:{k:'esfinge',ty:'b',tam:1.75},23:{k:'arvore',ty:'h',tam:1.85}};
RACAS[22].tam=1.65;const tamR=a=>a==7?2.25:a==3?1.5:a==2||a==4||a==5?1.14:FORMA[a]?FORMA[a].tam:RACAS[a].tam||1;

// aparência escolhida ao criar o personagem
const CABCOR=[['Natural',null],['Preto',['#0c0c12','#2c2c38','#5a5a6c']],['Castanho',['#2c1406','#6b3a16','#a8672e']],['Loiro',['#8a5a10','#e0b030','#fff0a0']],['Ruivo',['#6a1c04','#c8481a','#ff9a5a']],['Branco',['#8890a0','#d8dce8','#ffffff']],['Azul',['#0c2a80','#2f78f0','#9fd4ff']],['Verde',['#0c5020','#2fb050','#a0ffb0']],['Rosa',['#8a1c5a','#f05aa8','#ffc0e0']],['Roxo',['#3a1080','#8a4af0','#d0a8ff']],['Vermelho',['#600808','#d02020','#ff8070']],['Turquesa',['#066060','#16c0b0','#a8fff0']]];
const PELES=[['Clara'],['Bem clara',[1.04,1.14,1.2]],['Bronzeada',[.88,.82,.74]],['Morena',[.7,.62,.54]],['Negra',[.47,.4,.36]]];
const ROSTOS=[['Normal'],['Olhos azuis',{olho:'#1c5cf0'}],['Olhos verdes',{olho:'#0c9a3a'}],['Olhos vermelhos',{olho:'#e01010'}],['Sorriso',{pts:[[15,7,'#a02828'],[16,7,'#a02828']]}],['Bigode',{barba:[[14,7],[15,7],[16,7]]}],['Barba',{barba:[[14,7],[15,7],[16,7],[17,7],[14,8],[15,8],[16,8],[17,8]]}],['Barbão',{barba:[[14,7],[15,7],[16,7],[17,7],[14,8],[15,8],[16,8],[17,8],[14,9],[15,9],[16,9],[15,10],[16,10]]}],['Cicatriz',{pts:[[17,5,'#b02020'],[17,6,'#b02020'],[17,7,'#b02020']]}],['Pintura de guerra',{pts:[[14,7,'#e02020'],[17,7,'#e02020'],[15,5,'#e02020'],[16,5,'#e02020']]}],['Óculos',{pts:[[14,6,'#101018'],[15,6,'#8fd8ff'],[16,6,'#101018'],[17,6,'#8fd8ff']]}],['Tapa-olho',{pts:[[16,6,'#08080c'],[17,6,'#08080c'],[17,5,'#08080c'],[15,5,'#08080c'],[14,4,'#08080c']]}]];
