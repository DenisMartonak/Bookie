# Bookie
Bookie je závěrečný projekt pre predmet AP5PM
## Použité technológie

- Ionic 9+ Angular
- Capacitor 9
- Firebase
- [Open Library API](https://openlibrary.org/developers/api): vyhľadávanie kníh a obálky	
- Vitest + jsdom (unit testy), ESLint, Prettier
## Zostavenie a spustenie
```bash
npm install
ionic serve
```

### Android
```bash
ionic build
ionic cap sync android
ionic cap open android
ionic cap run android
```
### Release APK:
```bash
ionic build
npx cap sync android
cd android
./gradlew assembleReleas
# výstup: android/app/build/outputs/apk/release/
```
### Testy, lint a formatting
```bash
npm test -- --watch=false
npm run lint                
npm run format
npm run check
```


## Rozdelenie práce

| Člen tímu      | Práca                                                                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Denis Martoňák | Návrh a štruktúra aplikácie, integrácia Open Library API, Firebase prihlásenie a Firestore knižnica, detail knihy, nastavenia a cache,  štatistiky |
| Mikuláš Martin Šik     | Implementácia unit testov, offline režim, Ikona aplikacie                                                                                                                              |
| Claude - Opus 5.5     | Frontend, fixovanie bugov                                                                                                                            |


