# Hajvágósch

A Hajvágósch kör nyitásainak szervezését támogató webalkalmazás, amely önálló laboratóriumi munka keretében készült. Célja a szolgáltatások, a kliensjelentkezések és a beosztások egységes felületen történő kezelése, a szervezéshez szükséges manuális adminisztráció csökkentése.

A jelenlegi verzió egy helyi fejlesztői környezetben futtatható MVP (Minimum Viable Product).

## Funkcionalitás

### Kliensek

- Bejelentkezés Google-fiókkal, saját profil és kapcsolattartási adatok kezelése.
- Publikált, közelgő nyitások megtekintése.
- Jelentkezés egy vagy több szolgáltatásra, ráérés megadása 15 perces lépésekben.
- Jelentkezés módosítása a jelentkezési határidőig, visszavonása a nyitás kezdetéig.
- A publikált beosztásban a saját időpont megtekintése, illetve visszajelzés, ha nem sikerült időpontot kiosztani.

### Vezetőség

- Szolgáltatások létrehozása, szerkesztése, aktiválása és deaktiválása; alapértelmezett időtartam megadása.
- Nyitások létrehozása, elnevezése, szerkesztése és jelentkezési határidejük beállítása.
- Nyitások publikálása, publikálásuk visszavonása, lemondása és visszaállítása.
- Jelentkezések áttekintése, manuális időpontkiosztás, módosítás és törlés.
- Vizuális, idővonalas beosztás; párhuzamos időpontok megjelenítése.
- A beosztás publikálása a jelentkezési határidő lejárta után, illetve publikálásának visszavonása a nyitás kezdetéig.

### Üzleti szabályok

A nyitás állapota `DRAFT`, `PUBLISHED` vagy `CANCELLED`. A nyitás és a beosztás publikálása külön művelet. A nyitás publikálásának visszavonása után az adatai újra szerkeszthetők, a beosztás pedig rejtetté válik. Újrapublikáláskor a jelentkezési határidőnek a jövőben kell lennie.

A nyitás dátumának megváltoztatása törli a kiosztott időpontokat; az órák módosítása csak az új időkereten kívülre kerülő időpontokat törli. A jelentkezések és az eredeti ráérések megmaradnak. Dátumváltozáskor a vezetőségnek manuálisan kell egyeztetnie a kliensekkel.

Az időpontkiosztás figyelembe veszi a nyitás időkeretét, a kliens ráérését és a szolgáltatások időtartamát. A vezetőség felülírhatja az alapértelmezett összesített időtartamot. A párhuzamos időpontok megengedettek; a vizuális sávok nem jelentenek konkrét körtaghoz rendelést.

## Technológiák

| Backend | Frontend |
| --- | --- |
| Java 25, Kotlin 2.3.21 | React 19.3.1 |
| Spring Boot 4.1.2 | TypeScript 7.0.2 |
| Spring MVC, Spring Data JPA | Vite 8.3.5 |
| Spring Security, OAuth 2.0 / OIDC | React Router DOM 7.18.7 |
| PostgreSQL, Flyway | CSS |
| Gradle Wrapper 9.8.2 | npm |

## Architektúra és projektstruktúra

A frontend REST API-n keresztül kommunikál a backenddel. A backend felel az üzleti szabályokért, jogosultságellenőrzésért és az adatok perzisztálásáért. A Kotlin csomagok funkcionális területek szerint szerveződnek; a controller, service, repository, entity és DTO osztályok elkülönítik a felelősségeket. A frontend oldalakat, újrahasználható komponenseket, API-klienseket és TypeScript típusokat tartalmaz.

```text
backend/
  src/main/kotlin/hu/hajvagosch/
    application/    # Kliensjelentkezések
    appointment/    # Időpontkiosztás és beosztás
    auth/           # Autentikáció és biztonság
    availability/   # Körtagi ráérés adatmodellje
    opening/        # Nyitások
    service/        # Szolgáltatások
    user/           # Felhasználók és profilok
  src/main/resources/
    application.properties
    db/migration/   # Flyway migrációk
  src/test/
frontend/
  public/           # Statikus erőforrások, favicon
  src/
    api/            # REST API-kliensek
    components/     # Újrahasználható UI-elemek
    context/        # Autentikációs állapot
    hooks/
    layouts/
    pages/
    types/
    utils/
README.md
```

Az adatbázis fő táblái: `users`, `services`, `openings`, `applications`, `application_services`, `appointments`, `member_availabilities`. A körtagi ráérések adatmodellje elő van készítve, de a teljes funkció még nem része az MVP-nek.

## Helyi futtatás

### Előfeltételek

- JDK 25
- Node.js 20.19+ a 20-as ágon, vagy 22.12+ (a Vite csomag követelménye szerint), npm
- Futó PostgreSQL szerver
- Google Cloud projekt OAuth 2.0 webalkalmazás-klienssel

Külön Gradle telepítése nem szükséges, a repository tartalmazza a Gradle Wrappert.

### 1. Adatbázis

Hozz létre egy üres PostgreSQL adatbázist, például pgAdminban vagy SQL-paranccsal:

```sql
CREATE DATABASE hajvagosch;
```

Az alapértelmezett konfiguráció:

| Beállítás | Érték |
| --- | --- |
| JDBC URL | `jdbc:postgresql://localhost:5432/hajvagosch` |
| Felhasználó | `postgres` |
| Jelszó | `DBPW` környezeti változó |

Eltérő adatbázis esetén a `SPRING_DATASOURCE_URL` és `SPRING_DATASOURCE_USERNAME` környezeti változókkal felülírhatók az alapértékek. A Flyway indításkor automatikusan létrehozza és migrálja a sémát; a Hibernate ellenőrzi annak megfelelőségét (`ddl-auto=validate`).

### 2. Google OAuth konfiguráció

A Google Cloud Console felületén konfiguráld az OAuth hozzájárulási képernyőt, és hozz létre egy **Web application** típusú OAuth kliensazonosítót. Tesztelési módban add hozzá a használni kívánt Google-fiókokat a tesztfelhasználókhoz.

Az engedélyezett átirányítási URI:

```text
http://localhost:8080/login/oauth2/code/google
```

A backend sikeres bejelentkezés után a `http://localhost:5173/` címre irányít át.

### 3. Backend indítása

Állítsd be az alábbi környezeti változókat a backend futtatási környezetében (például IntelliJ IDEA Run Configuration alatt):

| Változó | Jelentés |
| --- | --- |
| `DBPW` | PostgreSQL jelszó |
| `GOOGLE_CLIENT_ID` | Google OAuth kliensazonosító |
| `GOOGLE_CLIENT_SECRET` | Google OAuth kliens titkos kulcsa |

A tényleges hitelesítő adatokat ne tárold a repositoryban.

Windows PowerShell (a helyőrzőket saját értékekre kell cserélni):

```powershell
cd backend
$env:DBPW = "<adatbazis-jelszo>"
$env:GOOGLE_CLIENT_ID = "<oauth-client-id>"
$env:GOOGLE_CLIENT_SECRET = "<oauth-client-secret>"
.\gradlew.bat bootRun
```

Linux/macOS:

```bash
cd backend
export DBPW='<adatbazis-jelszo>'
export GOOGLE_CLIENT_ID='<oauth-client-id>'
export GOOGLE_CLIENT_SECRET='<oauth-client-secret>'
./gradlew bootRun
```

Ha szükséges, Linux/macOS alatt adj futtatási jogosultságot a wrappernek (`chmod +x gradlew`). A backend alapértelmezett címe `http://localhost:8080`.

### 4. Frontend indítása

Egy másik terminálban, a projekt gyökérkönyvtárából:

```bash
cd frontend
npm ci
npm run dev
```

A webalkalmazás címe: `http://localhost:5173/`. A Vite automatikusan megnyitja a böngészőt, és az `/api` kéréseket a backendhez továbbítja. A jelenlegi OAuth és proxy konfiguráció a fenti helyi címekre épül; a 5173-as port legyen szabad.

### 5. Adminisztrátori jogosultság beállítása

Az első Google-bejelentkezéskor a rendszer automatikusan létrehozza a felhasználót `CLIENT` szerepkörrel. A felhasználó azonosítása a Google egyedi subject azonosítója alapján történik, nem a profilban megadott kapcsolattartási e-mail-cím alapján.

Az első adminisztrátor beállításához jelentkezz be, töltsd ki a profilodat, majd az adatbázisban ellenőrizd a megfelelő felhasználó azonosítóját:

```sql
SELECT id, name, email, role FROM users;
```

A megfelelő rekord azonosítójával futtasd a következő SQL-parancsot (az `1` csak példa):

```sql
UPDATE users SET role = 'ADMIN' WHERE id = 1;
```

Jelentkezz ki, majd ismét be, hogy az új jogosultság bekerüljön a munkamenetbe. A szerepkörhierarchia: `ADMIN > MEMBER > CLIENT`. A körtagi szerepkörhöz tartozó külön felhasználói funkciók később készülnek el.

## Biztonság

A hitelesítés Google OpenID Connect segítségével történik. A backend munkamenetalapú autentikációt, szerepköralapú hozzáférés-ellenőrzést és CSRF-védelmet használ. A frontend a módosító API-kérésekhez CSRF-tokent küld. A kliensoldali védett útvonalak a felhasználói élményt szolgálják; a jogosultságokat a backend is ellenőrzi.

## Build és tesztelés

Backend (a szükséges adatbázis- és OAuth-konfiguráció mellett):

```powershell
cd backend
.\gradlew.bat build
```

Linux/macOS alatt a megfelelő parancs `./gradlew build`. A backend tartalmaz egy Spring Boot alkalmazáskontextus-betöltési tesztet (`BackendApplicationTests`).

Frontend:

```bash
cd frontend
npm ci
npm run build
```

A frontend build TypeScript-ellenőrzést és Vite buildet futtat, a kimenet a `frontend/dist` könyvtárba kerül. A lintelés külön az `npm run lint` paranccsal indítható.

A fejlesztés során manuális funkcionális és integrációs tesztelés történt, többek között a bejelentkezés, jogosultságkezelés, profilkezelés, szolgáltatás- és nyitáskezelés, jelentkezés, időpontkiosztás, publikálás és a kliensoldali megjelenítés ellenőrzésével. A fejlesztő a végleges alkalmazást is manuálisan végigtesztelte. Teljes automatizált üzleti logikai tesztcsomag még nem készült.

## Továbbfejlesztési lehetőségek

- Automatikus e-mailes értesítések a beosztás eredményéről és az időpontváltozásokról.
- Kapcsolattartási e-mail-cím hitelesítése.
- Körtagi ráérések kezelése és körbe jelentkezés.
- Ráérés újbóli megerősítése nyitásmódosítás esetén.
- Korábbi nyitások archívuma.
- Egyedi pixel art arculat és a felhasználói felület további finomítása.
- Automatizált tesztek bővítése, éles környezethez szükséges konfiguráció és üzembe helyezés.
