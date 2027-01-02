/* Seuraava tehtävä tulosruudussa: voiton jälkeen näkyy seuraavan tehtävän kuva, nimi, yksi juonilause ja eteneminen, ja alla on Pelaa-nappi.
   Tilastot ovat napautuksen takana. (Tommi 28.12.2026: joka tehtävän jälkeen pitäisi tulla mieli pelata uusi.)
   Kuvat: kuvat/tarkkaampuja/seuraava/<tehtävä>.webp (800x372), otettu pelin omista 3D-kentistä. Jos kuva puuttuu, näkyy valikon maalattu kuva.
   JUONI: lause kuuluu SEURAAVAAN tehtävään ja kertoo, miksi sinne mennään. Ketju kulkee tehtävälistan järjestyksessä, joten järjestystä ei tarvitse muuttaa.
   Saaren muilla paikoilla näkyy päämajan oma viesti (NATMSG), eikä samaa viestiä enää näytetä erikseen.
   Häviö, loputon tila ja tilanne ilman seuraavaa tehtävää käyttävät entistä tulosruutua. */
(function(){'use strict';
const DIR='kuvat/tarkkaampuja/seuraava/',V='?v=1';
/* suomi, englanti, ruotsi, saksa, ranska, espanja */
const JUONI={
 city:['Kaupungin läpi ajaa saattue, jota mikään armeija ei tunnusta omakseen.','A convoy is crossing the city, and no army admits it is theirs.','En konvoj kör genom staden, och ingen armé vill kännas vid den.','Ein Konvoi fährt durch die Stadt, und keine Armee will ihn kennen.','Un convoi traverse la ville, et aucune armée ne le reconnaît.','Un convoy cruza la ciudad y ningún ejército lo reconoce como suyo.'],
 field:['Saattue oli harhautus. Oikea lasti kulkee panssarivaunun suojassa.','The convoy was a decoy. The real cargo is travelling under the guard of a tank.','Konvojen var en avledning. Den riktiga lasten går i skydd av en stridsvagn.','Der Konvoi war ein Ablenkungsmanöver. Die echte Ladung fährt im Schutz eines Panzers.','Le convoi était un leurre. La vraie cargaison voyage sous la garde d\'un char.','El convoy era un señuelo. La carga de verdad viaja protegida por un tanque.'],
 snow:['Vaunun polttoaine tuli vuorilta. Siellä on varikko, jota ei ole kartalla.','The tank\'s fuel came from the mountains. There is a depot up there that is on no map.','Stridsvagnens bränsle kom från bergen. Där finns en depå som inte syns på någon karta.','Der Treibstoff des Panzers kam aus den Bergen. Dort liegt ein Depot, das auf keiner Karte steht.','Le carburant du char venait des montagnes. Il y a là-haut un dépôt absent de toutes les cartes.','El combustible del tanque venía de las montañas. Allí hay un depósito que no sale en ningún mapa.'],
 guard:['Varikolta löytyi lista. Ensimmäinen nimi puhuu huomenna torilla.','There was a list at the depot. The first name on it speaks in the square tomorrow.','På depån låg en lista. Det första namnet talar på torget i morgon.','Im Depot lag eine Liste. Der erste Name darauf hält morgen eine Rede auf dem Platz.','Au dépôt, il y avait une liste. Le premier nom prend la parole demain sur la place.','En el depósito había una lista. El primer nombre habla mañana en la plaza.'],
 harbor:['Yhdellä terroristeista oli satamakortti. Se on voimassa vain tänään.','One of the terrorists had a harbour pass. It is valid today only.','En av terroristerna hade ett hamnkort. Det gäller bara i dag.','Einer der Terroristen hatte einen Hafenausweis. Er gilt nur heute.','L\'un des terroristes avait un badge du port. Il n\'est valable qu\'aujourd\'hui.','Uno de los terroristas llevaba un pase del puerto. Solo vale para hoy.'],
 night:['Salakuljettajat saivat käskynsä komentajalta. Hän liikkuu vain öisin.','The smugglers took their orders from a commander. He only moves at night.','Smugglarna fick sina order av en befälhavare. Han rör sig bara på natten.','Die Schmuggler bekamen ihre Befehle von einem Kommandanten. Er ist nur nachts unterwegs.','Les contrebandiers recevaient leurs ordres d\'un commandant. Il ne sort que la nuit.','Los contrabandistas recibían órdenes de un comandante. Solo se mueve de noche.'],
 parade:['Komentajalla oli sama lista. Toinen nimi on presidentti, ja tänään on paraati.','The commander had the same list. The second name is the president, and the parade is today.','Befälhavaren hade samma lista. Det andra namnet är presidenten, och i dag är det parad.','Der Kommandant hatte dieselbe Liste. Der zweite Name ist der Präsident, und heute ist Parade.','Le commandant avait la même liste. Le deuxième nom est celui du président, et le défilé est aujourd\'hui.','El comandante tenía la misma lista. El segundo nombre es el presidente, y hoy hay desfile.'],
 heli:['Kattoampujan palkan maksoi kenraali. Hän on aavikolla ja pakkaa laukkujaan.','A general paid the rooftop sniper. He is in the desert, packing his bags.','Prickskytten på taket fick betalt av en general. Han är i öknen och packar sina väskor.','Den Schützen auf dem Dach bezahlte ein General. Er ist in der Wüste und packt gerade.','C\'est un général qui payait le tireur du toit. Il est dans le désert et fait ses valises.','Un general pagaba al francotirador de la azotea. Está en el desierto, haciendo las maletas.'],
 bank:['Kenraalin tilit jäädytettiin. Nyt hänen miehensä hakevat rahat itse.','The general\'s accounts were frozen. Now his men are collecting the money in person.','Generalens konton frystes. Nu hämtar hans män pengarna själva.','Die Konten des Generals wurden eingefroren. Jetzt holen seine Männer das Geld persönlich ab.','Les comptes du général ont été gelés. Ses hommes viennent donc chercher l\'argent eux-mêmes.','Congelaron las cuentas del general. Ahora sus hombres van a por el dinero en persona.'],
 storm:['Aavikolla kaatui kaksoisolento. Oikea kenraali odottaa kopteria lumimyrskyssä.','The man in the desert was a double. The real general is waiting for a helicopter in a snowstorm.','Mannen i öknen var en dubbelgångare. Den riktiga generalen väntar på en helikopter i snöstormen.','Der Mann in der Wüste war ein Doppelgänger. Der echte General wartet im Schneesturm auf einen Hubschrauber.','L\'homme du désert était un sosie. Le vrai général attend un hélicoptère dans la tempête de neige.','El hombre del desierto era un doble. El general de verdad espera un helicóptero en plena ventisca.'],
 harbor2:['Kenraalin puhelin soi yhä. Soittaja odottaa lähetystä yöllä satamassa.','The general\'s phone is still ringing. The caller expects a shipment at the harbour tonight.','Generalens telefon ringer fortfarande. Den som ringer väntar en leverans i hamnen i natt.','Das Telefon des Generals klingelt noch immer. Der Anrufer erwartet heute Nacht eine Lieferung im Hafen.','Le téléphone du général sonne encore. Celui qui appelle attend une livraison au port cette nuit.','El teléfono del general sigue sonando. Quien llama espera un envío esta noche en el puerto.'],
 hostage:['Lähetys ei ollut aseita. Se oli ihmisiä.','The shipment was not weapons. It was people.','Leveransen var inte vapen. Det var människor.','Die Lieferung waren keine Waffen. Es waren Menschen.','La livraison, ce n\'étaient pas des armes. C\'étaient des gens.','El envío no eran armas. Eran personas.'],
 summit:['Panttivanki kuuli listan viimeisen nimen. Se mies puhuu tänään huippukokouksessa.','A hostage heard the last name on the list. That man speaks at the summit today.','En ur gisslan hörde det sista namnet på listan. Den mannen talar på toppmötet i dag.','Eine Geisel hörte den letzten Namen auf der Liste. Dieser Mann spricht heute auf dem Gipfel.','Un otage a entendu le dernier nom de la liste. Cet homme parle aujourd\'hui au sommet.','Un rehén oyó el último nombre de la lista. Ese hombre habla hoy en la cumbre.'],
 prison:['Pidätetyt aikoivat puhua, joten joku avasi vankilan portin. Heidät tarvitaan elävinä.','The prisoners were about to talk, so someone opened the prison gate. We need them alive.','Fångarna tänkte prata, så någon öppnade fängelseporten. Vi behöver dem levande.','Die Gefangenen wollten reden, also öffnete jemand das Gefängnistor. Wir brauchen sie lebend.','Les détenus allaient parler, alors quelqu\'un a ouvert la porte de la prison. Il nous les faut vivants.','Los presos iban a hablar, así que alguien abrió la puerta de la cárcel. Los necesitamos vivos.'],
 bomb:['Selliin jäi piirustus: kolme pommia ja yksi kello.','They left a drawing in the cell: three bombs and one clock.','I cellen låg en skiss: tre bomber och en klocka.','In der Zelle blieb eine Zeichnung zurück: drei Bomben und eine Uhr.','Dans la cellule, il restait un dessin : trois bombes et une horloge.','En la celda quedó un dibujo: tres bombas y un reloj.'],
 forest:['Pommit koottiin metsässä. Siellä on enemmän vartijoita kuin hiihtäjiä.','The bombs were built in the forest. It has more guards than skiers.','Bomberna byggdes i skogen. Där finns fler vakter än skidåkare.','Die Bomben wurden im Wald gebaut. Dort gibt es mehr Wachen als Skiläufer.','Les bombes étaient assemblées dans la forêt. On y croise plus de gardes que de skieurs.','Las bombas se montaban en el bosque. Allí hay más guardias que esquiadores.'],
 rail:['Metsän takana on rata, jota ei enää käytetä. Silti siellä kulkee juna.','Beyond the forest there is a disused railway. A train runs on it anyway.','Bortom skogen finns en järnväg som inte längre används. Ändå går det ett tåg där.','Hinter dem Wald liegt eine stillgelegte Bahnstrecke. Trotzdem fährt dort ein Zug.','Derrière la forêt, il y a une voie ferrée abandonnée. Un train y roule quand même.','Detrás del bosque hay una vía abandonada. Aun así, por ella circula un tren.'],
 convoy:['Junassa oli todistaja. Hän tietää, kuka soitti kenraalille. Vie hänet turvaan.','There was a witness on the train. He knows who called the general. Get him to safety.','På tåget fanns ett vittne. Han vet vem som ringde generalen. För honom i säkerhet.','Im Zug saß ein Zeuge. Er weiß, wer den General angerufen hat. Bring ihn in Sicherheit.','Il y avait un témoin dans le train. Il sait qui appelait le général. Mets-le en lieu sûr.','En el tren iba un testigo. Sabe quién llamaba al general. Ponlo a salvo.'],
 chase:['Joku vuoti reitin. Auto vaihdetaan lennosta.','Someone leaked the route. You change cars on the move.','Någon läckte rutten. Ni byter bil i farten.','Jemand hat die Route verraten. Ihr wechselt das Auto während der Fahrt.','Quelqu\'un a vendu l\'itinéraire. Vous changez de voiture en route.','Alguien filtró la ruta. Cambiáis de coche sobre la marcha.'],
 armored:['Loppumatka ajetaan panssariautolla. Tarkastuspisteillä ei kysytä papereita.','The last stretch is by armoured car. Nobody at the checkpoints will ask for papers.','Sista biten åker ni pansarbil. Vid kontrollerna frågar ingen efter papper.','Das letzte Stück geht es im Panzerwagen weiter. An den Kontrollpunkten fragt niemand nach Papieren.','La fin du trajet se fait en voiture blindée. Aux points de contrôle, personne ne demande les papiers.','El último tramo se hace en coche blindado. En los controles nadie pide los papeles.'],
 copter:['Todistaja antoi osoitteen. Kun poliisi koputti, autot lähtivät takaovesta.','The witness gave an address. When the police knocked, the cars left by the back door.','Vittnet gav en adress. När polisen knackade på körde bilarna ut på baksidan.','Der Zeuge nannte eine Adresse. Als die Polizei klopfte, fuhren die Autos hinten hinaus.','Le témoin a donné une adresse. Quand la police a frappé, les voitures sont parties par derrière.','El testigo dio una dirección. Cuando la policía llamó, los coches salieron por detrás.'],
 chopper:['Yksi kuljettajista puhui. Loput odottavat keskustan katoilla.','One of the drivers talked. The rest are waiting on the downtown rooftops.','En av förarna pratade. Resten väntar på taken i centrum.','Einer der Fahrer hat geredet. Der Rest wartet auf den Dächern der Innenstadt.','L\'un des chauffeurs a parlé. Les autres attendent sur les toits du centre-ville.','Uno de los conductores habló. Los demás esperan en las azoteas del centro.'],
 bridge:['Viimeiset pakenevat sillan yli. Toisella puolella odottaa kopteri.','The last of them are fleeing across a bridge. A helicopter is waiting on the other side.','De sista flyr över en bro. På andra sidan väntar en helikopter.','Die Letzten fliehen über eine Brücke. Auf der anderen Seite wartet ein Hubschrauber.','Les derniers s\'enfuient par un pont. De l\'autre côté, un hélicoptère attend.','Los últimos huyen por un puente. Al otro lado espera un helicóptero.'],
 maze:['Kopterin reitti päättyi kartanoon. Sen puutarha on tehty eksymistä varten.','The helicopter was heading for a manor. Its garden was made for getting lost.','Helikoptern var på väg till en herrgård. Trädgården är gjord för att gå vilse i.','Der Hubschrauber wollte zu einem Herrenhaus. Der Garten dort ist zum Verirren gemacht.','L\'hélicoptère se rendait à un manoir. Son jardin est fait pour qu\'on s\'y perde.','El helicóptero iba hacia una mansión. Su jardín está hecho para perderse.'],
 maze2:['Kartanon alla on portaat, joita ei ole piirustuksissa.','Under the manor there are stairs that are not in any drawing.','Under herrgården finns en trappa som inte syns på ritningarna.','Unter dem Herrenhaus gibt es eine Treppe, die in keinem Plan steht.','Sous le manoir, il y a un escalier qui ne figure sur aucun plan.','Debajo de la mansión hay una escalera que no sale en los planos.'],
 cave:['Saarella on rauha. Luolasta löytyi silta, jota ei ole millään kartalla.','The island is at peace. A cave hides a bridge that is on no map.','Ön har fred. I en grotta finns en bro som inte syns på någon karta.','Auf der Insel herrscht Frieden. In einer Höhle liegt eine Brücke, die auf keiner Karte steht.',"L'île est en paix. Une grotte cache un pont absent de toutes les cartes.",'La isla está en paz. Una cueva esconde un puente que no figura en ningún mapa.'],
 smug:['Katakombeista löytyi kartta saarelle. Kenraalille soitettiin juuri sieltä.','The catacombs held a map to an island. That is where the calls to the general came from.','I katakomberna låg en karta till en ö. Det var därifrån någon ringde generalen.','In den Katakomben lag die Karte einer Insel. Von dort wurde der General angerufen.','Dans les catacombes, il y avait la carte d\'une île. C\'est de là qu\'on appelait le général.','En las catacumbas había un mapa de una isla. Desde allí llamaban al general.'],
 cove:['Laiva on pohjassa. Kartasta löytyi poukama, josta kenraalille soitettiin.','The ship is at the bottom. The chart shows the cove the general was called from.','Fartyget ligger på botten. På kartan finns viken som generalen blev uppringd från.','Das Schiff liegt auf Grund. Die Karte zeigt die Bucht, aus der der General angerufen wurde.','Le navire est par le fond. La carte montre la crique d\'où l\'on appelait le général.','El barco está en el fondo. La carta muestra la cala desde donde llamaban al general.']};
/* # = luku; pelin kääntäjä sijoittaa luvut samaan järjestykseen kaikissa kielissä */
const UI={
 'Seuraavaksi':['Up next','Härnäst','Als Nächstes','À suivre','A continuación'],
 'Pelaa':['Play','Spela','Spielen','Jouer','Jugar'],
 'Tilastot':['Stats','Statistik','Statistik','Stats','Datos'],
 'Enää # tehtävä, niin Osa # aukeaa':['# more mission and Part # opens','# uppdrag till, sedan öppnas Del #','Noch # Einsatz, dann öffnet sich Teil #','Encore # mission et la Partie # s\'ouvre','# misión más y se abre la Parte #'],
 'Vielä # tehtävää, niin Osa # aukeaa':['# more missions and Part # opens','# uppdrag till, sedan öppnas Del #','Noch # Einsätze, dann öffnet sich Teil #','Encore # missions et la Partie # s\'ouvre','# misiones más y se abre la Parte #'],
 'Enää # tehtävä, niin saari aukeaa':['# more mission and the island opens','# uppdrag till, sedan öppnas ön','Noch # Einsatz, dann öffnet sich die Insel','Encore # mission et l\'île s\'ouvre','# misión más y se abre la isla'],
 'Vielä # tehtävää, niin saari aukeaa':['# more missions and the island opens','# uppdrag till, sedan öppnas ön','Noch # Einsätze, dann öffnet sich die Insel','Encore # missions et l\'île s\'ouvre','# misiones más y se abre la isla'],
 'Saarella tehty # / #':['Island: # / # done','Ön: # / # klara','Insel: # / # geschafft','Île : # / # faites','Isla: # / # hechas'],
 'Tehtäviä tehty # / #':['Missions: # / # done','Uppdrag: # / # klara','Einsätze: # / # geschafft','Missions : # / # faites','Misiones: # / # hechas'],
 '# uutta tehtävää':['# new missions','# nya uppdrag','# neue Einsätze','# nouvelles missions','# misiones nuevas'],
 'Yksi tähti puuttuu':['One star missing','En stjärna saknas','Ein Stern fehlt noch','Il manque une étoile','Falta una estrella'],
 'Kaksi tähteä puuttuu':['Two stars missing','Två stjärnor saknas','Zwei Sterne fehlen noch','Il manque deux étoiles','Faltan dos estrellas'],
 'Ennätyksesi on #':['Your record is #','Ditt rekord är #','Dein Rekord ist #','Ton record est de #','Tu récord es #']};
const CSS=`
#result .rp.nx #stars,#result .rp.nx #resTotal,#result .rp.nx #bHint,#result .rp.nn #bHint,#result .rp.nn #bRetry,#result .rp.gg #bRetry{display:none!important}
#resStats .nsW{margin:2px 0 1px;text-align:center;font-weight:700;font-size:17px;color:#ff8a7a}
#result .rp.gl .gkR{margin:8px 0 6px}
#result .rp.nx #resName{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 12px}
.nsS{color:#ffcc33;letter-spacing:3px;white-space:nowrap}
#result .rp.nx #resStats{display:flex;flex-direction:column;gap:9px;padding:11px 14px 13px;font-size:15px;line-height:1.35}
#resStats .nsTop{align-items:center;gap:10px}
#resStats .nsP{font-size:30px;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}
#resStats .nsM{flex:1;min-width:0;display:flex;justify-content:center;text-align:center;font-size:15px;line-height:1.15}
#resStats .nsM .rrec,#resStats .nsM .rnear{font-size:15px;justify-content:center}
#resStats .nsB{all:unset;box-sizing:border-box;flex:none;padding:9px 0 9px 8px;margin:-9px 0;font-size:15px;color:#d3d7dc;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#resStats .nsB i{display:inline-block;font-style:normal;transition:transform .2s}
#resStats .nsB[aria-expanded=true] i{transform:rotate(180deg)}
#resStats .nsB:focus-visible{outline:2px solid #ff8a1e;border-radius:4px}
#resStats .nsT{display:block;font-size:16px;line-height:1.45;padding:2px 0 4px;border-top:1px solid rgba(255,255,255,.12);border-bottom:1px solid rgba(255,255,255,.12)}
#resStats .nsT.hidden{display:none}
#resStats .nsR{flex-wrap:wrap;align-items:center;gap:4px 14px}
#resStats .nsR .nxr{flex:1 1 auto;justify-content:flex-end}
#resStats .nsR .nxr>span{display:none}
#resStats .nsR b{font-weight:600;white-space:nowrap}
#resStats .nsC{display:block;flex:none;border-radius:12px;overflow:hidden;background:#1b1d20;border:1px solid rgba(255,255,255,.16);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;animation:nsIn .42s .28s cubic-bezier(.2,.8,.3,1) backwards}
.nsI{position:relative;display:block;height:clamp(104px,19vh,176px);background:#14161a 50% 40%/cover no-repeat}
.nsI::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(10,12,15,0) 26%,rgba(10,12,15,.6) 62%,rgba(10,12,15,.94))}
.nsI span{position:absolute;z-index:1;left:14px;right:14px;bottom:8px;display:block}
.nsI small{display:block;font-size:13px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#ff9d42;margin-bottom:3px}
#resStats .nsI b{display:block;font-size:25px;line-height:1.05;color:#fff}
.nsH{display:block;padding:10px 14px 3px;font-size:17px;line-height:1.35;color:#fff;text-wrap:pretty}
.nsG{display:flex;align-items:center;gap:10px;padding:6px 14px 13px;color:#c9ccd1}
.nsD{flex:none;display:flex;gap:6px}
.nsD i{width:11px;height:11px;border-radius:50%;background:#62676f}
.nsD i.on{background:#ff8a1e}
.nsG .nxb{flex:none;margin:0;width:70px}
.nsG .nsS{font-size:16px;letter-spacing:2px}
body.kats .nsC{pointer-events:none}
@keyframes nsIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@media (orientation:portrait){#result .rp.nx,#result .rp.gl{max-height:88%}}
@media (orientation:portrait) and (max-height:760px){#result .rp.nx #resTitle{font-size:25px;padding:11px 14px 9px}#result .rp.nx #resStats{padding-top:9px;gap:7px}.nsI{height:82px}.nsH{font-size:15.5px;line-height:1.3;padding:8px 14px 2px}.nsG{font-size:13.5px;gap:8px;padding:5px 14px 10px}.nsG .nxb{width:44px}#resStats .nsI b{font-size:22px}}
@media (max-height:460px){#result .rp.nx #resStats{padding:7px 12px 9px;gap:6px;font-size:14px}#resStats .nsP{font-size:23px}#resStats .nsR{display:none}.nsI{height:78px}.nsI::after{background:linear-gradient(rgba(10,12,15,.3),rgba(10,12,15,.72) 50%,rgba(10,12,15,.94))}#resStats .nsI b{font-size:20px}.nsI small{font-size:11px;margin-bottom:1px}.nsH{font-size:14px;padding:7px 12px 9px}.nsG{display:none}}
@media (max-height:370px){.nsI{height:56px}}
/* vaakaruudussa kuva täyttää vapaan tilan */
@media (orientation:landscape){#result .rp.nx{display:flex;flex-direction:column}#result .rp.nx>*{flex:none}#result .rp.nx #resStats{flex:1 0 auto}#resStats .nsC{flex:1 0 auto;display:flex;flex-direction:column;max-height:560px}.nsI{flex:1 0 auto}}
@media (max-width:385px),(orientation:landscape){#resStats .nsM .rrec,#resStats .nsM .rnear{font-size:13px}#resStats .nsTop{gap:7px}}
@media (prefers-reduced-motion:reduce){#resStats .nsC{animation:none}#resStats .nsB i{transition:none}}`;
window.TASeuraava=function(G){
  const {SAVE,SET,MISSIONS,$,fmt,dn,trS}=G,CAMP=MISSIONS.filter(m=>[1,2,3,4,6].includes(m.part));
  const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
  for(const k in UI)if(!G.TRD[k])G.TRD[k]=UI[k];
  for(const k in JUONI)G.TRD[JUONI[k][0]]=JUONI[k].slice(1);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
  const rp=$('result').querySelector('.rp'),st=$('resStats');let shown=null,run=0;

  /* katselutilassa Simo etenee omassa järjestyksessään, eikä tallennus muutu */
  const kats=()=>window.__kats&&window.__kats.on;
  const next=()=>{if(!kats())return G.nxMission();const i=MISSIONS.findIndex(m=>m.id===__kats.LIST[__kats.i+1]);return i<0?null:i;};
  /* saari aukeaa: ensin kartta, vasta sitten ensimmäinen paikka */
  const opening=m=>!kats()&&m.part===8&&G.natNewsId()==='story';
  const art=m=>opening(m)?'kuvat/tarkkaampuja/valtio-kartta-pieni.webp':DIR+m.id+'.webp'+V;
  function line(m){const own=JUONI[m.id]&&JUONI[m.id][0],msg=G.NATMSG[m.id]&&G.NATMSG[m.id][0];
    if(m.part===8)return own&&G.baseAll()?own:msg||m.desc;return own||m.desc;}

  /* eteneminen: mitä seuraava tehtävä tuo lähemmäs. a/n = tehty/kaikki, s = tähdet */
  function prog(m){if(kats())return null;const s=dn(m.id),cnt=L=>L.filter(x=>dn(x.id)>0).length;
    if(opening(m))return {t:G.natPins().length+' uutta tehtävää'};
    if(s>0){if(s<3)return {s,t:s===2?'Yksi tähti puuttuu':'Kaksi tähteä puuttuu'};const b=(SAVE.best||{})[m.id+(SAVE.rnd?':'+SAVE.rnd:'')];return b?{t:'Ennätyksesi on '+fmt(b)}:null;}
    if(m.part===8){const P=G.natPins().filter(q=>!q.rest),a=P.filter(q=>G.natDone(q.id)).length;return {a,n:P.length,t:'Saarella tehty '+a+' / '+P.length};}
    const more=(r,x)=>(r===1?'Enää 1 tehtävä':'Vielä '+r+' tehtävää')+', niin '+x+' aukeaa',to={1:2,2:3,3:4,4:6}[m.part];
    if(!SAVE.rnd&&to&&!G.partOpen(to)){const L=CAMP.filter(x=>x.part===m.part),a=cnt(L);return {a,n:L.length,t:more(L.length-a,'Osa '+(to===6?5:to))};}
    const a=cnt(CAMP),n=CAMP.length;return {a,n,t:!SAVE.rnd&&!G.natVis()?more(n-a,'saari'):'Tehtäviä tehty '+a+' / '+n};}
  function progEl(p){const g=el('span','nsG');
    if(p.n&&p.n<=5){const d=el('span','nsD');for(let i=0;i<p.n;i++)d.append(el('i',i<p.a?'on':''));g.append(d);}
    else if(p.n){const b=el('i','nxb'),q=el('i');q.style.width=Math.round(p.a/p.n*100)+'%';b.append(q);g.append(b);}
    else if(p.s)g.append(el('span','nsS','★'.repeat(p.s)+'☆'.repeat(3-p.s)));
    g.append(el('span','',p.t));return g;}

  function card(nx){const m=MISSIONS[nx],c=el('section','nsC'),i=el('span','nsI'),t=el('span'),p=prog(m);
    let back='';try{back=',url('+G.thumb(m.id)+')';}catch(e){}
    i.style.backgroundImage='url('+art(m)+')'+back;
    t.append(el('small','','Seuraavaksi'),el('b','',opening(m)?'Saari':m.name));i.append(t);c.append(i,el('span','nsH',line(m)));if(p)c.append(progEl(p));
    /* kuvan napautus vie samaan paikkaan kuin Pelaa; heti ilmestyttyään kortti ei reagoi, jos sormi on vielä laukaisimella */
    const t0=performance.now();c.addEventListener('click',()=>{if(performance.now()-t0>800){G.initAudio();G.go(nx);}});return c;}

  /* pisteet juoksevat nollasta summaan */
  function count(e,v){const id=++run,t0=performance.now(),T=650;if(!(v>0)||matchMedia('(prefers-reduced-motion: reduce)').matches){e.textContent=v>0?'+'+fmt(v):'';return;}
    e.textContent='+0';setTimeout(()=>{if(id===run)e.textContent='+'+fmt(v);},T+400);/* summa on oikein, vaikka piirto pysähtyisi */
    const f=()=>{if(id!==run)return;const u=Math.min(1,(performance.now()-t0)/T);e.textContent='+'+fmt(Math.round(v*(1-Math.pow(1-u,3))));if(u<1)requestAnimationFrame(f);};requestAnimationFrame(f);}

  /* kaksi keikkaa valittavaksi (ta-keikat.js) */
  const gigs=()=>{const K=G.gigs&&G.gigs();if(!K||kats())return null;try{return K.row();}catch(e){console.warn('keikat',e);return null;}};

  /* keikan tulosruutu: samat osat kuin tehtävässä, mutta palkkio on kiinteä eikä tähtiä ole. Epäonnistumisen jälkeen iso nappi yrittää samaa keikkaa uudelleen */
  function gig(win,o){run++;shown=null;const M=G.M(),bn=$('bNext'),t=$('resTitle'),nx=next(),s=(SAVE.gigs||{}).s||0;rp.classList.remove('nn','gl');rp.classList.add('nx','gg');
    t.textContent='';t.append('Keikka',innerHeight<=760?' ':el('br'),win?'hoidettu':'meni pieleen');t.classList.toggle('fail',!win);
    $('resName').textContent=o.name+' · '+o.place;$('stars').textContent='';st.textContent='';
    if(win){const top=el('div','nsTop'),mid=el('span','nsM'),pts=el('b','nsP'),row=el('div','nsR');if(s>1)mid.append(el('span','rrec','🔥 Putki '+s));top.append(pts,mid);row.innerHTML=G.nxRow();st.append(top);if(row.children.length)st.append(row);count(pts,M.score);}
    else st.append(el('p','nsW',o.why));
    if(nx!=null&&nx>=0)st.append(card(nx));const r=gigs();if(r)st.append(r);
    M.again=!win;bn.classList.toggle('hidden',win&&nx==null);bn.textContent=trS(!win?'▶ Uudelleen':nx===-1||(nx!=null&&opening(MISSIONS[nx]))?'Avaa kartta':'▶ Pelaa');
    if(nx!=null&&nx>=0&&!opening(MISSIONS[nx]))shown=MISSIONS[nx].id;rp.scrollTop=0;}

  /* kutsutaan, kun entinen tulosruutu on täytetty: rivit siirretään uuteen järjestykseen */
  function result(win){run++;shown=null;rp.classList.remove('nx','nn','gg','gl');const M=G.M(),bn=$('bNext');if(!M)return;
    if(!win){/* häviö: entinen ruutu, mutta vinkin alla on kaksi keikkaa, jotta pelattavaa on, vaikka tehtävä ei mene läpi */
      if(M.def.id==='endless'||M.def.part===5)return;const r=gigs();if(r){const f=st.querySelector('.ftip');if(f)f.after(r);else st.prepend(r);rp.classList.add('gl');}return;}
    /* tukikohdassa seuraava yö on iso nappi, koska se jatkaa peliä */
    if(M.nxNight&&!kats()){bn.classList.remove('hidden');bn.textContent='▶ '+trS('Seuraava yö');rp.classList.add('nn');return;}
    if(bn.classList.contains('hidden')&&!kats())return;const nx=next();if(nx==null||nx<0)return;
    const m=MISSIONS[nx],stat=el('div','nsT'+(SET.tilastot?'':' hidden')),top=el('div','nsTop'),mid=el('span','nsM'),row=el('div','nsR'),pts=el('b','nsP');
    for(const r of [...st.children]){const a=r.children[0],b=r.children[1],k=a?a.textContent:'';
      if(r.classList.contains('rrec')||r.classList.contains('rnear'))mid.append(r);
      else if(r.classList.contains('nxr'))row.append(r);
      else if(r.tagName==='DIV'&&!r.className&&!r.getAttribute('style')&&r.children.length===2&&a.tagName==='SPAN'&&b.tagName==='B'){
        if(k.startsWith('🎁')){row.prepend(el('b','','🎁 '+b.textContent));r.remove();}else if(!(k.startsWith('🔥')&&M.dsb))stat.append(r);}}
    const bt=el('button','nsB');bt.type='button';bt.append(el('span','','Tilastot'),' ',el('i','','▾'));bt.setAttribute('aria-expanded',String(!!SET.tilastot));
    bt.addEventListener('click',()=>{SET.tilastot=!SET.tilastot;G.saveSet();G.snd.click();stat.classList.toggle('hidden',!SET.tilastot);bt.setAttribute('aria-expanded',String(!!SET.tilastot));});
    top.append(pts,mid,bt);st.append(top,stat);if(row.children.length)st.append(row);st.append(card(nx));{const r=gigs();if(r)st.append(r);}count(pts,M.score);
    const sr=$('stars').textContent;if(sr)$('resName').append(el('span','nsS',sr));
    const br=$('resTitle').querySelector('br');if(br&&innerHeight<=760)br.replaceWith(' ');
    bn.textContent=trS(opening(m)?'Avaa kartta':'▶ Pelaa');shown=opening(m)?null:m.id;rp.classList.add('nx');rp.scrollTop=0;}

  /* kuva haetaan jo tehtävän aikana, jotta se on valmiina tulosruudussa */
  const got=new Set();
  function pre(){const nx=next();if(nx==null||nx<0)return;const u=art(MISSIONS[nx]);if(got.has(u))return;got.add(u);new Image().src=u;}
  return {result,gig,pre,told:id=>shown===id};
};
})();
