# Sezioni:
1) Signup e Login utente
2) Eventi: lista eventi, aggiunta nuovo evento, modifica, cancellazione evento
    - Possibilità di filtrare gli eventi
    - Associazione evento all'utente corrente loggato
    - Funzionalità per cambiare lo status dell'evento come 'TODO', 'DONE' e 'FAVORITE'. 'DONE', insieme al planned_date valorizzato, lo aggiunge allo storico degli eventi fatti (tabella 'participants').
    
3) Links: lista dei link, aggiunta nuovo link, modifica, cancellazione link e possibilità di associarlo ad un evento

4) Storico eventi: lista eventi partecipati:
    - Possibilità di cancellazione
    - Aggiunta degli eventi con status 'TODO' o 'FAVORITE' o senza status, contrassegnando lo status del relativo evento come 'DONE'

5) Itinerari: lista itinerari, aggiunta nuovo itinerario, modifica, cancellazione itinerario:
    - Possibilità di filtrare gli eventi
    - Associazione itinerario all'utente corrente loggato
    - L'inserimento di 'start_place' e 'destination', che corrispondono a luoghi/città, inserirà automaticamente i valori dentro la tabella dei luoghi, 'places'

6) Luoghi: lista dei luoghi, modifica del luogo aggiungendo una description, cancellazione di un luogo
