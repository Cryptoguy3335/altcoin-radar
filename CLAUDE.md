# Altcoin Radar (meme tracker)

Praat Nederlands met de gebruiker, in gewone taal zonder onnodige git-termen.

## Ophalen en opslaan
- Bij het openen van dit project haalt een hook vanzelf de nieuwste versie van GitHub. Is dat mislukt, los het dan eerst op en gooi nooit lokale wijzigingen weg zonder te vragen.
- Zegt de gebruiker "klaar", doe dan dit:
  1. Kijk na wat er is gewijzigd en of de tracker nog werkt. Is er iets kapot, meld dat en push niet.
  2. Controleer dat er geen wachtwoorden of sleutels in staan: deze repository is openbaar.
  3. Commit met een korte omschrijving.
  4. Voer `git pull --rebase` uit en push naar `main`.
  5. Vertel in een of twee zinnen wat er is opgeslagen.
- Commit en push niet zonder "klaar" of een andere duidelijke vraag daarom.
- Lukt pushen niet omdat er geen login is, help de gebruiker dan met inloggen bij GitHub. Vraag nooit om een wachtwoord of token in de chat.

## Lokaal bekijken
Start `python3 -m http.server 8002` in deze map en open http://localhost:8002. Er is geen installatie of buildstap nodig.

## Bestanden
- `index.html`: de hele pagina. Het scherm "Check" haalt de gegevens van één munt live in de browser op bij DexScreener, RugCheck (Solana) en GoPlus (de andere netwerken); dat gaat buiten `data.json` om. "Linked wallets" daar gebruikt `clusters.mjs` uit de PACK-tracker, zodat beide apps hetzelfde antwoord geven. "Security" op de pagina van een munt komt uit `pack-tracker/?sec`, in een iframe buiten `#app`: pas dat dus daar aan. De grafiek met Fib niveaus en volume op de detailpagina van een munt haalt zijn prijzen live bij GeckoTerminal (ongeveer 10 verzoeken per minuut).
- `collect.mjs`: verzamelt de munten. GitHub draait dit ongeveer elk uur via `.github/workflows/radar.yml`. Elke ronde start zelf de volgende, na de wachttijd van 45 minuten op de environment `pauze` (GitHub: Settings, Environments). De planning in dat bestand is alleen reserve, omdat GitHub de meeste geplande rondes overslaat.
- Aan het begin en eind van elke ronde maakt `radar.yml` ook de PACK-meldingen wakker (privé-repository `pack-alerts`). Daarvoor staat in GitHub het geheim `PACK_ALERTS_KEY` (Settings, Secrets and variables, Actions): een sleutel die alleen workflows in die repository mag starten. Zonder of met een verlopen sleutel draait de radar gewoon door.
- `data.json`: staat alleen op de branch `data` en wordt door GitHub bijgewerkt. De hook zet een kopie in deze map om lokaal te bekijken. Commit dit bestand nooit naar `main`.
- `track.json`: staat ook alleen op de branch `data`. Hierin houdt `collect.mjs` bij wat de prijs deed na elke score. Commit dit bestand nooit naar `main`.
- De pagina leest `data.json` uit de openbare repository. Maak de repository dus niet privé zonder dit aan te passen.
- `finder/`: de privépagina Altcoin finder, op https://cryptoguy3335.github.io/altcoin-radar/finder/. `data.bin` is versleuteld en alleen te openen met de privélink van de gebruiker. Pas hier niets met de hand aan: alles komt uit de privérepository `pack-alerts` (`zoeker/github.mjs`). Zet de sleutel of de privélink nooit in deze repository, ook niet in een commit.
