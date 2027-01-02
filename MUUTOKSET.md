# Myyrän metsä

# MITÄÄN EI SAA TEHDÄ NÄKYMÄTTÖMÄKSI ILMAN KÄYTTÄJÄN ERIKSEEN ANTAMAA LUPAA

Sääntö koskee myös osittaista häivyttämistä ja kutistamista näkyvyyden parantamiseksi. Etualan kasvi saa peittää Myyrän. Katso [projektin pysyvät ohjeet](AGENTS.md).

## v46 · 2.1.2027

**Kukat ja taipuminen.** Versiossa 45 kamera muutti kasvien korkeutta kahdessa kohdassa. Lisäksi metsänreunan pienet kukat kutistuivat etäisyyden mukaan ja niiltä puuttui kosketus. Nyt vieressä kulkeminen taivuttaa vartta. Kameran suunta ei muuta kasvin mittakaavaa. Painunut kukinto kääntyy varren mukana maan tasoon. Askel ja jalan alta vapautuminen käyttävät versioissa 25–26 kehitettyä mallia. Kastelu kasvattaa kukkapenkin edelleen.

**Ovikello.** Kissankello ja sen varjo pysyvät paikoillaan myös Myyrän edessä. Kukintoihin voi osua niiden näkyvällä pinnalla. Kosketus, soitto ja perhosen vierailu säilyvät. Myös Siilin, suojalehden ja puunrunkojen läpikuultavuus poistettiin kameran ja Myyrän välistä.

**Sommittelu.** Pesän edessä on tilaa kävellä kahden kukkaryhmän välissä. Kasvien paikat valitaan maiseman luonnissa. Kameran kääntäminen ei muuta niitä.

### Kukkien lähteet

Aikakohdat lasketaan toimitetun leikkeen alusta. Pelin piirrokset ja kolmiulotteiset kasvit ovat sovituksia. Puutarhan kuva on erillinen pysäytyskuva.

| Lähde | Tarkistettava tuntomerkki |
| --- | --- |
| 1000074986.png | Pyöreä punaoranssi malja, vaalea aaltoileva reuna ja kolme pistettä. Sinivioletissa kukassa on kolme kärkeä ja tumma verhiö. Vaaleanpunaisessa tähdessä on viisi violettikärkistä sakaraa ja keltainen keskusta. |
| Jakso 029, 00:06, 1000074983.png | Riippuvat sinivioletit kellot, terävä helma ja tummat heteet. Keltaisten kukkien tumma yläreuna ja vihreä tyvi. |
| Jakso 029, 00:13, 1000074987.png | Valkoiset pitkät terälehdet, lovireunaiset punaiset kukat ja vaalea keskusta, kehinä maalattu voikukka ja vaaleanpunaiset, tummapilkulliset tähkät. |
| Jakso 029, 00:22, 1000074985.png | Saniaisen alla oleva matala sininen kukkaryhmä ja keltaiset keskustat. |
| Jakso 029, 01:02–01:05 | Pesäkummun vieressä kolmihaarainen kello ja perhosen aiheuttama liike. Pelin riippuva asento noudattaa kuvan 1000074983.png kelloja. |
| 1000074989.png ja 1000074984.png | Vaaleat tähtimäiset kukat juurakolla ja pienet valkeat kukinnot. |
| Jakso 028, 00:50–00:53 | Lammen lumpeen vaaleat, kellertävätyviset terälehdet. |

### Tarkistukset

- `node tests/kukat.cjs` käyttää pelin omaa piirto- ja ohjauskoodia (Node ja @napi-rs/canvas 0.1.100). Testi tarkistaa myös, että tämän lokin uusin versio vastaa pelin skriptejä.
- 720 × 480 ja 360 × 660. Neljä kamerakulmaa, 14 kasvitapausta, pysähdys, palautuminen, Myyrä, Siili, kastelu ja ovikello yhdeksässä sijainnissa kuvasuuntaa kohti. Hiiri, kosketus ja E-näppäin simuloitiin.
- Tarkistettu kuvista aloitus, kukkapenkki, metsä, Siilin suoja, lampi ja kukan painuminen askelen alla. Kulku pesältä lammen rantaan ja paluu Home-toiminnolla onnistuivat kahdessa kuvasuunnassa. Pensaaseen painautuminen tarkistettiin neljässä nykyisen kartan pensaassa.
- Fyysisen kosketuslaitteen tuntuma ja kaiuttimen ääni jäävät laitetestiin. Erillinen kokeilu on edeltävän vaiheen vertailuversio.
