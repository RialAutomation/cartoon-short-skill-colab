#!/usr/bin/env python3
"""Ep. 2 sound cues (made in the session, user rule 2026-12-03: downloads here, never on the pod).
Writes audio/sfx_cues.json; with --download also fetches each Mixkit preview into audio/sfx/<id>.mp3 + LICENSES.csv."""
import csv, json, os, sys, time, urllib.request
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
#  id, t, max, kind, mixkit id, title, italiano
C = [
 ("room_night", 0.0, 3.6, "bed", 1787, "Summer night crickets", "notte in camera (grilli lontani)"),
 ("jacket", 0.0, 1.2, "hit", 1898, "Cloth slide out", "il giubbotto preso dall'armadio"),
 ("paper_pull", 0.2, 2.6, "hit", 2379, "Papers being moved or wrinkling", "lo scontrino che esce dalla tasca"),
 ("print_compiti", 5.54, 0.9, "hit", 1371, "Vintage dot printing", "stampa: Compiti fatti copiare"),
 ("whoosh_1", 5.45, 0.8, "hit", 1489, "Air woosh", "passaggio al ricordo"),
 ("class_kids", 5.7, 2.6, "bed", 2254, "Children voices in school", "classe di terza elementare"),
 ("pencil_1", 6.8, 0.6, "hit", 3194, "Writing pencil", "matita che copia"),
 ("pencil_2", 7.5, 0.6, "hit", 2376, "Short pencil writing", "matita che copia"),
 ("door_open", 8.2, 1.2, "hit", 195, "Creaky door open", "porta di casa aperta"),
 ("box_slide", 12.5, 0.8, "hit", 2380, "Paper quick movement", "cartone della pizza spinto"),
 ("teen_laugh", 14.3, 1.4, "hit", 428, "Laughing teenager", "risata con la pizza"),
 ("voice_end", 19.55, 0.8, "hit", 2354, "Message pop alert", "il vocale finisce"),
 ("print_cambia", 20.19, 0.9, "hit", 1371, "Vintage dot printing", "stampa: la carta cambia"),
 ("whoosh_2", 21.6, 0.8, "hit", 1489, "Air woosh", "passaggio alla macchina"),
 ("street_night", 21.7, 4.5, "bed", 1789, "Summer night crickets loop", "notte sotto casa"),
 ("car_laugh", 22.4, 1.6, "hit", 429, "Laughing teenagers", "risate in macchina"),
 ("clock_beep", 24.95, 0.5, "hit", 2866, "Digital quick tone", "l'orologio segna le 03:00"),
 ("cloth_shoulder", 26.6, 0.8, "hit", 1898, "Cloth slide out", "mano sulla spalla"),
 ("clock_tick", 29.8, 5.0, "bed", 1059, "Tick tock clock close up", "notte prima della maturità"),
 ("page_turn", 30.5, 1.0, "hit", 1105, "Big paper page turn", "pagina del libro di storia"),
 ("print_diradano", 34.91, 0.9, "hit", 1371, "Vintage dot printing", "stampa: le righe si diradano"),
 ("typing", 36.75, 1.5, "hit", 1393, "Smartphone typing", "scrivi Stasera non posso"),
 ("send_pop", 38.3, 0.6, "hit", 2357, "Bubble pop up alert notification", "messaggio inviato"),
 ("notif_1", 40.0, 0.6, "hit", 2356, "Dry pop up notification alert", "Auguri (notifica)"),
 ("notif_2", 40.85, 0.6, "hit", 2356, "Dry pop up notification alert", "Auguri (notifica)"),
 ("notif_3", 41.6, 0.6, "hit", 2356, "Dry pop up notification alert", "Auguri (notifica)"),
 ("notif_4", 42.3, 0.6, "hit", 2356, "Dry pop up notification alert", "Auguri (notifica)"),
 ("suitcase", 43.8, 1.0, "hit", 2385, "Paper crinkle", "vestiti nella valigia"),
 ("msg_torni", 45.5, 0.6, "hit", 2354, "Message pop alert", "Ci vediamo quando torni?"),
 ("type_certo", 46.1, 0.8, "hit", 1393, "Smartphone typing", "certo!"),
 ("print_pagato", 49.94, 0.9, "hit", 1371, "Vintage dot printing", "stampa: Pagato con"),
 ("party_cheer", 49.85, 1.6, "hit", 531, "Birthday crowd party cheer", "festa dei 18"),
 ("party_laugh", 50.3, 3.2, "bed", 429, "Laughing teenagers", "festa dei 18"),
 ("ringtone", 51.2, 1.3, "hit", 1359, "Marimba ringtone", "lo chiami tu"),
 ("clock_single", 52.5, 0.5, "hit", 1061, "Clock ticker single", "le 23:00"),
 ("keys", 53.2, 0.8, "hit", 1558, "Keys moving", "prende le chiavi"),
 ("paper_test", 54.1, 0.8, "hit", 2380, "Paper quick movement", "la verifica sul banco"),
 ("scooter", 56.8, 2.4, "hit", 2732, "Motorcycle hum passing by", "il motorino"),
 ("scrape", 58.3, 1.0, "hit", 1534, "Metallic door sliding", "graffio contro il muretto"),
 ("scrape_2", 58.45, 0.6, "hit", 2799, "Metallic sword scrape", "graffio"),
 ("print_totale", 60.86, 0.9, "hit", 1371, "Vintage dot printing", "stampa: totale 0,00"),
 ("print_long", 63.9, 3.2, "hit", 1371, "Vintage dot printing", "l'ultima riga lentissima"),
 ("tap_play", 67.25, 0.4, "hit", 2580, "Light button", "premi play"),
 ("counter_click", 69.7, 0.5, "hit", 1117, "Classic click", "il contatore scatta 3.401"),
 ("rec_start", 70.45, 0.5, "hit", 2357, "Bubble pop up alert notification", "inizi a registrare"),
]
cues = [{"id": c[0], "t": c[1], "max": c[2], "kind": c[3], "search": f"Mixkit '{c[5]}' (id {c[4]})", "it": c[6]} for c in C]
music = {"file": "audio/music/music.mp3", "search": "Mixkit 'Piano Reflections' (music id 22), same as Ep. 1", "start": 20.2,
         "on": [[20.2, 62.2], [69.7, 72.53]],
         "note": "script: no music in the comic part (0-20 s), enters at 'Poi la carta cambia'; total silence for 'Tranne una cosa' (series signature, same as Ep. 1); back softly after his voice message"}
json.dump({"about": "Lo scontrino Ep. 2 sound effects (Mixkit Free License, no credit needed). kind hit = peak -12 dB under the voice; bed = 12 dB lower.", "music": music, "cues": cues},
          open("audio/sfx_cues.json", "w"), ensure_ascii=False, indent=1)
print(len(cues), "cues")
if "--download" in sys.argv:
    UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
    rows = []
    for c in C:
        dst = f"audio/sfx/{c[0]}.mp3"; url = f"https://assets.mixkit.co/active_storage/sfx/{c[4]}/{c[4]}-preview.mp3"
        if not os.path.exists(dst):
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read(); open(dst, "wb").write(data); time.sleep(0.2)
        rows.append({"id": c[0], "file": f"{c[0]}.mp3", "source_url": url, "license": "Mixkit Free License (https://mixkit.co/license/)", "title": c[5]})
    rows.append({"id": "music", "file": "../music/music.mp3", "source_url": "https://assets.mixkit.co/music/22/22.mp3", "license": "Mixkit Stock Music Free License (https://mixkit.co/license/)", "title": "Piano Reflections"})
    w = csv.DictWriter(open("audio/sfx/LICENSES.csv", "w", newline=""), fieldnames=["id", "file", "source_url", "license", "title"]); w.writeheader(); w.writerows(rows)
    print("downloaded", len(rows) - 1)
