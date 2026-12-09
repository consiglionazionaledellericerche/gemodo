#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
# SPDX-License-Identifier: AGPL-3.0-or-later

"""Prepara un realm Keycloak per GEMODO, tramite l'API di amministrazione.

Fa le stesse cose descritte a mano in docs/installazione.md, passo 3:

1. client `gemodo-backend`: non serve al login, porta i ruoli applicativi;
2. i cinque ruoli applicativi su quel client;
3. client pubblico `gemodo-frontend` per il login (Authorization Code + PKCE);
4. il claim `contexts` nel token, letto dall'attributo utente `gemodo_contexts`
   (saltabile con --senza-contexts se il realm lo produce già);
5. a richiesta, il ruolo GEMODO_ADMIN a un utente e un ruolo di contesto a un
   altro.

Si può rilanciare: ciò che esiste già non viene ricreato né modificato.
Solo libreria standard di Python 3.9+.

Esempio:
    KC_ADMIN_PASSWORD=... python3 deploy/keycloak/configura_keycloak.py \\
        --keycloak https://sso.ente.example.org --realm ente \\
        --gemodo https://gemodo.ente.example.org \\
        --amministratore mario.rossi --gestore anna.bianchi --contesto bandi
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

RUOLI_APPLICATIVI = {
    "GEMODO_ADMIN": "Configura integrazioni, tipi documento, policy e cornice di pagina",
    "GEMODO_MODELLI_GESTORE": "Crea, compone e pubblica i modelli",
    "GEMODO_CONSULTAZIONE": "Consulta i modelli in sola lettura",
    "DOCUMENTI_VIEWER": "Consulta il catalogo dei modelli pubblicati",
    "DOCUMENTI_GENERATORE": "Genera documenti dai modelli pubblicati",
}
ATTRIBUTO_CONTESTI = "gemodo_contexts"


class Keycloak:
    def __init__(self, base: str, realm: str, token: str) -> None:
        self.admin = f"{base.rstrip('/')}/admin/realms/{realm}"
        self.token = token

    def chiama(self, metodo: str, percorso: str, dati=None):
        corpo = None if dati is None else json.dumps(dati).encode()
        richiesta = urllib.request.Request(
            self.admin + percorso, data=corpo, method=metodo,
            headers={"Authorization": f"Bearer {self.token}", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(richiesta) as risposta:
                testo = risposta.read()
                return json.loads(testo) if testo else None
        except urllib.error.HTTPError as errore:
            raise SystemExit(f"{metodo} {percorso}: HTTP {errore.code} {errore.read().decode()[:300]}")

    def client(self, client_id: str):
        trovati = self.chiama("GET", f"/clients?clientId={urllib.parse.quote(client_id)}")
        return trovati[0] if trovati else None

    def utente(self, username: str):
        trovati = self.chiama("GET", f"/users?exact=true&username={urllib.parse.quote(username)}")
        if not trovati:
            raise SystemExit(f"Utente '{username}' non trovato nel realm: crearlo prima.")
        return trovati[0]


def token_admin(base: str, realm_admin: str, utente: str, password: str) -> str:
    dati = urllib.parse.urlencode({
        "client_id": "admin-cli", "grant_type": "password", "username": utente, "password": password,
    }).encode()
    url = f"{base.rstrip('/')}/realms/{realm_admin}/protocol/openid-connect/token"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=dati)) as risposta:
            return json.loads(risposta.read())["access_token"]
    except urllib.error.HTTPError as errore:
        raise SystemExit(f"Accesso amministrativo a Keycloak non riuscito: HTTP {errore.code}")


def fatto(messaggio: str) -> None:
    print(f"  - {messaggio}")


def configura(kc: Keycloak, args) -> None:
    # 1-2. Client che porta i ruoli applicativi.
    backend = kc.client(args.client_ruoli)
    if backend is None:
        kc.chiama("POST", "/clients", {
            "clientId": args.client_ruoli, "name": "GEMODO - ruoli applicativi",
            "publicClient": False, "bearerOnly": True, "standardFlowEnabled": False,
            "directAccessGrantsEnabled": False, "serviceAccountsEnabled": False,
        })
        backend = kc.client(args.client_ruoli)
        fatto(f"creato il client {args.client_ruoli}")
    else:
        fatto(f"client {args.client_ruoli} già presente")
    presenti = {r["name"] for r in kc.chiama("GET", f"/clients/{backend['id']}/roles")}
    for nome, descrizione in RUOLI_APPLICATIVI.items():
        if nome not in presenti:
            kc.chiama("POST", f"/clients/{backend['id']}/roles", {"name": nome, "description": descrizione})
            fatto(f"creato il ruolo {nome}")

    # 3. Client pubblico per il login all'interfaccia.
    frontend = kc.client(args.client_login)
    if frontend is None:
        origine = args.gemodo.rstrip("/")
        kc.chiama("POST", "/clients", {
            "clientId": args.client_login, "name": "GEMODO - interfaccia",
            "publicClient": True, "standardFlowEnabled": True,
            "directAccessGrantsEnabled": False, "implicitFlowEnabled": False,
            "redirectUris": [f"{origine}/*"], "webOrigins": [origine],
            "attributes": {"pkce.code.challenge.method": "S256", "post.logout.redirect.uris": f"{origine}/*"},
        })
        frontend = kc.client(args.client_login)
        fatto(f"creato il client {args.client_login} per {origine}")
    else:
        fatto(f"client {args.client_login} già presente: indirizzi non modificati")

    # 4. Claim `contexts` dall'attributo utente.
    if not args.senza_contexts:
        profilo = kc.chiama("GET", "/users/profile")
        if not any(a["name"] == ATTRIBUTO_CONTESTI for a in profilo.get("attributes", [])):
            profilo["attributes"].append({
                "name": ATTRIBUTO_CONTESTI, "displayName": "Contesti GEMODO",
                "permissions": {"view": ["admin"], "edit": ["admin"]}, "multivalued": False,
            })
            kc.chiama("PUT", "/users/profile", profilo)
            fatto(f"aggiunto l'attributo utente {ATTRIBUTO_CONTESTI}")
        mapper = kc.chiama("GET", f"/clients/{frontend['id']}/protocol-mappers/models")
        if not any(m["name"] == "gemodo-contexts" for m in mapper):
            kc.chiama("POST", f"/clients/{frontend['id']}/protocol-mappers/models", {
                "name": "gemodo-contexts", "protocol": "openid-connect",
                "protocolMapper": "oidc-usermodel-attribute-mapper",
                "config": {
                    "user.attribute": ATTRIBUTO_CONTESTI, "claim.name": "contexts",
                    "jsonType.label": "JSON", "access.token.claim": "true",
                    "id.token.claim": "false", "userinfo.token.claim": "false",
                },
            })
            fatto("aggiunto il mapper del claim contexts")

    # 5. Utenti, a richiesta.
    if args.amministratore:
        utente = kc.utente(args.amministratore)
        ruolo = kc.chiama("GET", f"/clients/{backend['id']}/roles/GEMODO_ADMIN")
        kc.chiama("POST", f"/users/{utente['id']}/role-mappings/clients/{backend['id']}", [ruolo])
        fatto(f"{args.amministratore}: ruolo GEMODO_ADMIN")
    if args.gestore:
        if not args.contesto:
            raise SystemExit("--gestore richiede --contesto")
        utente = kc.utente(args.gestore)
        attributi = utente.get("attributes") or {}
        contesti = json.loads((attributi.get(ATTRIBUTO_CONTESTI) or ["{}"])[0])
        ruoli = contesti.setdefault(args.contesto, {}).setdefault("roles", [])
        voce = f"{args.ruolo_contesto}#{args.contesto}"
        if voce not in ruoli:
            ruoli.append(voce)
        attributi[ATTRIBUTO_CONTESTI] = [json.dumps(contesti)]
        utente["attributes"] = attributi
        kc.chiama("PUT", f"/users/{utente['id']}", utente)
        fatto(f"{args.gestore}: {voce} nel claim contexts")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--keycloak", required=True, help="indirizzo di Keycloak, per esempio https://sso.ente.it")
    p.add_argument("--realm", required=True, help="realm in cui configurare GEMODO")
    p.add_argument("--gemodo", required=True, help="indirizzo pubblico di GEMODO, per esempio https://gemodo.ente.it")
    p.add_argument("--admin-realm", default="master", help="realm dell'utente amministratore (default master)")
    p.add_argument("--admin-utente", default=os.getenv("KC_ADMIN_USER", "admin"))
    p.add_argument("--client-ruoli", default="gemodo-backend", help="= KEYCLOAK_AUDIENCE")
    p.add_argument("--client-login", default="gemodo-frontend", help="= KEYCLOAK_FRONTEND_CLIENT_ID")
    p.add_argument("--senza-contexts", action="store_true", help="il realm produce già il claim contexts")
    p.add_argument("--amministratore", help="utente a cui dare GEMODO_ADMIN")
    p.add_argument("--gestore", help="utente a cui dare un ruolo di contesto")
    p.add_argument("--contesto", help="codice del contesto, per esempio bandi")
    p.add_argument("--ruolo-contesto", default="ROLE_MANAGER", help="ruolo nel contesto (default ROLE_MANAGER)")
    args = p.parse_args()

    password = os.getenv("KC_ADMIN_PASSWORD")
    if not password:
        sys.exit("Impostare KC_ADMIN_PASSWORD (password dell'amministratore di Keycloak).")
    kc = Keycloak(args.keycloak, args.realm, token_admin(args.keycloak, args.admin_realm, args.admin_utente, password))
    print(f"Realm {args.realm}:")
    configura(kc, args)
    print("Fatto.")


if __name__ == "__main__":
    main()
