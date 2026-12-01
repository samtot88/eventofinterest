# Analisi 
# EventOfInterest è una web application utile come organizzatore personale di attività outdoor, eventi e itinerari, con una distinzione chiara tra ciò che ti interessa fare, ciò che hai programmato e ciò che hai effettivamente svolto.

# Obiettivo
Raccogliere idee, organizzare giornate libere e weekend, pianificare itinerari e conservare uno storico delle esperienze effettuate.

Le principali categorie di attività:
- Trekking ed escursioni.
- Eventi, sagre, manifestazioni e festival.
- Visite a borghi, città, parchi e luoghi di interesse.
- Itinerari turistici e naturalistici.
- Giornate libere e attività personali.

# Tabelle: 

USERS
id, name, surname, email, interests

EVENTS
id, title, type, description, location, planned_date, link, status,
user_id, itinerary_id

ITINERARIES
id, created_at, start_place, destination, description, stage_list, stage_orders,
notes, user_id

LINKS
id, title, description, event_id, itinerary_id

PARTICIPANTS
id, start_date, end_date, notes, event_id

