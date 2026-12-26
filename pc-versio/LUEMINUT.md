# Sharpshooter 3D, tietokoneversio (Windows)

Tietokoneversio kootaan live-pelistä (`tarkkaampuja.html`). Puhelin- ja selainversio pysyvät ennallaan.

- `pc.js`: hiiri, näppäimet, ohjetekstit kuudella kielellä, koko näyttö ja lopetusnappi. Lisätään vain tietokoneversioon.
- `main.js`, `preload.js`: ohjelmaikkuna. Peli luetaan paketista, eikä ohjelma ota yhteyttä nettiin.
- `fontit/`: Roboto ja pelin hymiöt lippuineen (avoin OFL-lisenssi), jotta teksti ja kuvakkeet näyttävät Windowsissa samalta kuin puhelimessa. Jos peliin tulee uusi hymiö, `kokoa.py` huomauttaa siitä, ja `fontit/tee.py` tekee kirjasimet uudelleen.
- `rakenna.sh`: tekee asennustiedoston `Sharpshooter-3D-koeversio.exe`.

Pohjana on Electron 35.7.5, koska se toimi Wine-testissä. Steam-julkaisua varten kannattaa siirtyä uusimpaan versioon ja testata se oikealla Windowsilla.
