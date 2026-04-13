# User stories

## Catégorie sur les items

**En tant qu’**utilisateur,  
**je veux** associer chaque item à une catégorie (et pouvoir créer des catégories),  
**afin de** classer mes tâches (ex. Travail, Personnel, Études).

### Critères d’acceptation

- [ ] Je peux créer une catégorie avec un nom.
- [ ] La liste des catégories est disponible pour choisir une catégorie à l’ajout d’un item.
- [ ] Un item peut être sans catégorie (optionnel).
- [ ] La catégorie s’affiche sur chaque item dans la liste.
- [ ] En mode modification, je peux changer la catégorie d’un item.

### Technique (réalisé dans le projet)

- Table `Categories`, colonne `CategoryId` (nullable) sur `Items`.
- API : `GET/POST /api/categories`, items incluent `category` en JSON.
- Après pull : `dotnet ef database update` dans `backend`.

---

## Date d'échéance (DueDate)

**En tant qu’** utilisateur, **je veux** une date d’échéance optionnelle sur un item, **afin de** repérer ce qui est urgent.

- Champ `DueDate` nullable sur `Item`, migration `AddDueDateToItems`.
- Formulaire et édition : `input type="date"` ; affichage « Échéance : … » ; retard si non terminé et date &lt; aujourd’hui.

---

## Recherche en temps réel

**En tant qu’** utilisateur, **je veux** filtrer les items par mot-clé dans le nom ou la description, **afin de** retrouver une tâche rapidement.

- Champ `searchQuery` + filtre dans le `computed` `filteredItems` (insensible à la casse), combiné aux filtres catégorie et statut.
- Pas d’appel API supplémentaire : tout côté Vue.

---

## Tri des items

**En tant qu’** utilisateur, **je veux** trier la liste des items (après filtres / recherche), **afin de** prioriser par nom, par échéance ou par date de création.

### Critères d’acceptation

- [x] Un sélecteur « Trier par » est visible avec au moins : ordre d’origine (id), nom (A→Z), échéance (la plus proche en premier), date de création (plus récent en premier).
- [x] Le tri s’applique sur la liste **déjà filtrée** (catégorie, statut, recherche).
- [x] Les items **sans** échéance apparaissent après ceux qui en ont une, en tri « échéance ».

### Technique

- `sortBy` + computed `sortedFilteredItems` (copie triée de `filteredItems`), pas de changement API / MySQL.

---

## Priorité sur les items

**En tant qu’** utilisateur, **je veux** une priorité (Basse / Normale / Haute) sur chaque item, **afin de** distinguer l’urgent du reste.

### Critères d’acceptation

- [x] Chaque item a une priorité (défaut **Normale** côté API et formulaire).
- [x] Création et édition : choix de la priorité (liste déroulante).
- [x] La priorité s’affiche sur chaque ligne (badge coloré).
- [x] Filtre « Toutes / Haute / Normale / Basse » et tri « priorité (haute d’abord) ».

### Technique

- **Backend :** enum `ItemPriority`, colonne `Priority`, migration `AddPriorityToItems`, `PUT` met à jour `Priority`.
- **Frontend :** `priority` en JSON (`0` | `1` | `2`), `normalizePriority`, badges, `filterPriority`, tri `sortBy === 'priority'`.

**Base de données :** `dotnet ef database update` dans `backend` si la migration n’est pas encore appliquée.
