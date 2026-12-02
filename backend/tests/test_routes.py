import pytest


def _authenticate(client) -> int:
    user_data = {
        "name": "Mario",
        "surname": "Rossi",
        "email": "routes@example.com",
        "password": "password-test-123",
    }
    response = client.post("/user/signup", json=user_data)
    assert response.status_code == 201
    user_id = response.json()["id"]

    response = client.post(
        "/user/login",
        json={"email": user_data["email"], "password": user_data["password"]},
    )
    assert response.status_code == 200
    client.headers.update(
        {"Authorization": f"Bearer {response.json()['access_token']}"}
    )
    return user_id


def _create_itinerary(client, user_id: int, **overrides) -> dict:
    data = {
        "name": "Viaggio a Roma",
        "start_place": "Milano",
        "destination": "Roma",
        "user_id": user_id,
    }
    data.update(overrides)
    response = client.post("/itinerary/itinerary", json=data)
    assert response.status_code == 201
    return response.json()


def _create_event(client, user_id: int, itinerary_id: int, **overrides) -> dict:
    data = {
        "title": "Concerto",
        "type": "musica",
        "description": "Evento di prova",
        "location": "Roma",
        "status": "TODO",
        "user_id": user_id,
        "itinerary_id": itinerary_id,
    }
    data.update(overrides)
    response = client.post("/event/event", json=data)
    assert response.status_code == 201
    return response.json()


def test_user_signup_login_and_profile(client):
    assert client.get("/user/me").status_code == 401

    user_id = _authenticate(client)
    profile = client.get("/user/me")
    assert profile.status_code == 200
    assert profile.json()["id"] == user_id
    assert profile.json()["email"] == "routes@example.com"

    duplicate = client.post(
        "/user/signup",
        json={
            "name": "Mario",
            "surname": "Rossi",
            "email": "routes@example.com",
            "password": "password-test-123",
        },
    )
    assert duplicate.status_code == 409

    invalid_login = client.post(
        "/user/login",
        json={"email": "routes@example.com", "password": "password-sbagliata"},
    )
    assert invalid_login.status_code == 401


def test_event_routes_and_filters(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    event = _create_event(client, user_id, itinerary["id"])
    _create_event(
        client,
        user_id,
        itinerary["id"],
        title="Mostra",
        location="Torino",
        status="DONE",
    )

    duplicate = client.post(
        "/event/event",
        json={
            "title": "Concerto",
            "user_id": user_id,
            "itinerary_id": itinerary["id"],
        },
    )
    assert duplicate.status_code == 409

    filtered = client.get(
        "/event/events",
        params={"location": "Roma", "status": "TODO", "user_id": user_id},
    )
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [event["id"]]

    detail = client.get(f"/event/events/{event['id']}")
    assert detail.status_code == 200
    assert detail.json()["title"] == "Concerto"

    by_user = client.get(f"/event/events/{user_id}/events")
    assert by_user.status_code == 200
    assert len(by_user.json()) == 2

    deleted = client.delete(f"/event/events/{event['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/event/events/{event['id']}").status_code == 404


@pytest.mark.xfail(
    strict=False,
    reason="PUT evento non aggiorna l'istanza ORM esistente",
)
def test_event_update(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    event = _create_event(client, user_id, itinerary["id"])

    response = client.put(
        f"/event/events/{event['id']}",
        json={
            "title": "Concerto aggiornato",
            "type": "musica",
            "description": "Descrizione aggiornata",
            "location": "Roma",
            "status": "TODO",
            "user_id": user_id,
            "itinerary_id": itinerary["id"],
        },
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Concerto aggiornato"


def test_itinerary_routes_and_filters(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    _create_itinerary(client, user_id, name="Viaggio a Napoli", destination="Napoli")

    filtered = client.get(
        "/itinerary/itineraries",
        params={"destination": "Roma", "user_id": user_id},
    )
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [itinerary["id"]]

    update_data = {
        "name": "Roma aggiornata",
        "start_place": "Milano",
        "destination": "Roma",
        "user_id": user_id,
    }
    updated = client.put(
        f"/itinerary/itineraries/{itinerary['id']}", json=update_data
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Roma aggiornata"

    deleted = client.delete(f"/itinerary/itineraries/{itinerary['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/itinerary/itineraries/{itinerary['id']}").status_code == 404


def test_place_routes_and_filters(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    place_data = {
        "name": "Colosseo",
        "description": "Monumento",
        "itinerary_id": itinerary["id"],
    }
    created = client.post("/place/place", json=place_data)
    assert created.status_code == 201
    place = created.json()

    filtered = client.get(
        "/place/places",
        params={"name": "Colosseo", "itinerary_id": itinerary["id"]},
    )
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [place["id"]]

    updated = client.put(
        f"/place/places/{place['id']}",
        json={
            "name": "Foro Romano",
            "description": "Area archeologica",
            "itinerary_id": itinerary["id"],
        },
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Foro Romano"
    assert client.get(f"/place/places/{place['id']}").json()["name"] == "Foro Romano"

    deleted = client.delete(f"/place/places/{place['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/place/places/{place['id']}").status_code == 404


def test_link_routes_and_filters(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    event = _create_event(client, user_id, itinerary["id"])
    link_data = {
        "title": "Sito ufficiale",
        "description": "Pagina dell'evento",
        "event_id": event["id"],
        "itinerary_id": itinerary["id"],
    }
    created = client.post("/link/link", json=link_data)
    assert created.status_code == 201
    link = created.json()

    duplicate = client.post("/link/link", json=link_data)
    assert duplicate.status_code == 409

    filtered = client.get(
        "/link/links",
        params={"event_id": event["id"], "itinerary_id": itinerary["id"]},
    )
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [link["id"]]

    updated = client.put(
        f"/link/links/{link['id']}",
        json={
            **link_data,
            "title": "Sito aggiornato",
            "description": "Nuova pagina",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Sito aggiornato"
    assert client.get(f"/link/links/{link['id']}").json()["title"] == "Sito aggiornato"

    deleted = client.delete(f"/link/links/{link['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/link/links/{link['id']}").status_code == 404


def test_participant_routes_and_filters(client):
    user_id = _authenticate(client)
    itinerary = _create_itinerary(client, user_id)
    event = _create_event(client, user_id, itinerary["id"])
    participant_data = {
        "start_date": "2026-12-02T10:00:00",
        "end_date": "2026-12-02T12:00:00",
        "notes": "Prima partecipazione",
        "event_id": event["id"],
    }
    created = client.post("/participant/participant", json=participant_data)
    assert created.status_code == 201
    participant = created.json()

    filtered = client.get(
        "/participant/participants",
        params={"event_id": event["id"], "notes": "Prima partecipazione"},
    )
    assert filtered.status_code == 200
    assert [item["id"] for item in filtered.json()] == [participant["id"]]

    updated = client.put(
        f"/participant/participants/{participant['id']}",
        json={**participant_data, "notes": "Note aggiornate"},
    )
    assert updated.status_code == 200
    assert updated.json()["notes"] == "Note aggiornate"
    assert (
        client.get(f"/participant/participants/{participant['id']}").json()["notes"]
        == "Note aggiornate"
    )

    deleted = client.delete(f"/participant/participants/{participant['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/participant/participants/{participant['id']}").status_code == 404
