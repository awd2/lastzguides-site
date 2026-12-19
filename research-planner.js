(function () {
    "use strict";

    var SPEED_STORAGE_KEY = "lastz.researchPlanner.speed";
    var researchSpeed = null;
    var tableLauncher = null;
    var STORAGE_KEY = "lastz.researchPlanner.v3";
    var BACKUP_STORAGE_KEY = STORAGE_KEY + ".backup";
    var sharedBackup = null;
    var saveFailed = false;
    var loadedPlan = null;
    var beforeComplete = new Map();
    var undoPlan = null;
    var previewKey = STORAGE_KEY + ".preview";
    var preview = false;
    var conflict = false;
    var pendingWrites = new Set();
    var progressFields = ["levels", "goals", "previousTargets"];
    var LEGACY_STORAGE_KEY = "lastz.researchPlanner.v2";
    var LEGACY_NODE_STORAGE_KEY = "lastz.researchPlanner.v1";
    var PLANNER_EVENT_NAME = "planner_use";
    var entryMode = "new";
    var reportedSaveProblems = new Set();
    var meaningfulUseTracked = false;
    var plannerModalReturnFocus = null;
    var plannerModalReturnSnapshot = null;
    var data = window.LastZResearchPlannerData;
    var plannerLocale = detectPlannerLocale();
    var plannerStrings = {
        "en": {
            "level": "Level",
            "remaining": "Remaining",
            "spent": "Spent",
            "done": "Done",
            "target": "Target",
            "targetCost": "Target cost",
            "map": "Map",
            "table": "Table",
            "stats": "Stats",
            "prereqs": "Prereqs",
            "autoPrereqs": "Automatically mark prerequisites as done. Targets always include them.",
            "node": "Node",
            "actions": "Actions",
            "badges": "Badges",
            "max": "Max",
            "clear": "Clear",
            "fillPrereqs": "Fill prereqs",
            "targetMax": "Target max",
            "clearTarget": "Clear target",
            "clearDone": "Clear done",
            "markDone": "Mark done",
            "selectBranch": "Select branch",
            "branchControls": "Branch view controls",
            "clearGoal": "Clear targets for this branch",
            "branchStats": "Branch stats",
            "statScale": "current / target / max",
            "prerequisiteWarnings": "Prerequisite warnings",
            "decreaseLevel": "Decrease completed level for {node}",
            "increaseLevel": "Increase completed level for {node}",
            "completedControls": "Completed level controls",
            "targetsCleared": "Targets cleared.",
            "plannerReset": "Planner reset.",
            "clearTree": "Clear",
            "confirmClearTree": "Clear all completed levels and targets in {branch}? Other branches will stay.",
            "resetAll": "Reset completed levels and targets in all branches?",
            "clearAll": "Clear targets in all branches? Completed levels will stay.",
            "saveShared": "Replace my plan",
            "confirmReplace": "Replace your saved levels and targets in all branches with this shared plan?",
            "confirmKeep": "Keep this shared plan and delete the backup of your previous plan?",
            "otherTab": "Another tab changed your plan. Share this copy to keep it before reloading.",
            "reloadPlan": "Load saved plan",
            "sharedPreview": "Shared plan preview. Your saved plan is unchanged.",
            "sharedLoaded": "Shared plan loaded.",
            "restorePlan": "Restore my plan",
            "dismissSharedPlan": "Dismiss shared plan notice",
            "restoreLevel": "Restore level {level} for {node}",
            "sharedLoadFailed": "Could not load shared plan.",
            "shareAll": "Share all",
            "shareScope": "Share all branches",
            "shareCopied": "Link copied for all branches.",
            "replaceT10": "Replace your Unit Special Training levels with the T10 calculator levels? Other branches will stay unchanged.",
            "t10LoadFailed": "Could not load the T10 calculator levels.",
            "sharePrompt": "Copy share link:",
            "shareReady": "Share link ready.",
            "statsDescription": "Current / target / max bonuses for this branch.",
            "branchSummary": "{nodes} nodes / {levels} levels",
            "unlockRequirement": "In-game requirements · {requirements}",
            "labLevel": "Lab Level {level}",
            "nextLevelNeeds": "Level {level} needs: {requirements}",
            "requiredNode": "{node} Lv. {level}",
            "pathRecalculated": "We recalculated your research path.",
            "restoreTargets": "Restore previous targets",
            "keepTargets": "Keep new targets",
            "saveFailed": "This plan isn’t saved.",
            "copyPlanLink": "Copy link",
            "damagedPlan": "The saved plan could not be read.",
            "t10Unlock": "Final node unlocks T10",
            "numberedLabLevel": "Laboratory {number} Level {level}",
            "clearNodeTarget": "Clear target for {node}",
            "setNodeMaxTarget": "Set max target for {node}",
            "clearNodeDone": "Clear completed levels for {node}",
            "completeNode": "Complete {node}",
            "openNodeRemaining": "Open {node} details, {amount} badges left",
            "nodeLevel": "Lv. {done}/{max}",
            "nodeTarget": "target {level}",
            "clearNode": "Clear {node}",
            "targetLevelCost": "This node only · to Lv. {level}",
            "setTargetLevel": "Set target level {level}",
            "branchTableTitle": "{branch} Table",
            "branchStatsTitle": "{branch} Stats",
            "missingPrerequisites": "{node} has completed levels but missing prerequisites: {requirements}.",
            "levelTableShort": "Lv",
            "fullBranchCost": "Full cost",
            "finishBranchCost": "To finish",
            "levelsCompleted": "Levels completed",
            "badgesSpent": "Badges spent",
            "electricity": "Electricity",
            "zent": "Zent",
            "time": "Time",
            "badgeResearch": "Badge research",
            "noBadgeResearch": "No-badge research",
            "day": "d",
            "hour": "h",
            "minute": "m",
            "second": "s",
            "openNodeDetails": "Open {node} details, {amount} Zent left",
            "researchSpeed": "Research speed, %",
            "speedPlaceholder": "e.g. 319",
            "speedTip": "In game: open any research, tap ⓘ next to Duration and use the top line, “Research Speed Up”.",
            "speedError": "Enter a research speed from 0 to 1000%.",
            "addSpeed": "Add research speed",
            "speedHelp": "Where to find your research speed",
            "bonus": "Bonus",
            "power": "Power",
            "unlocks": "Unlocks: {name}",
            "tableDescription": "Node levels, targets and resource costs.",
            "manualPrereqs": "Mark prerequisites as done yourself. Targets still include them.",
            "allTargets": "All targets in this branch",
            "unlockCheck": "These percentages track saved levels and badges spent. Check unlock progress in the game.",
            "openRequired": "Open {node}, required at Lv. {level}",
            "requiredLevel": "Required Lv. {level}",
            "replaceTarget": "Replace the current targets in this branch with {node} Lv. {level}?",
            "pathLevelCost": "Remaining to Lv. {level} with prerequisites in this branch",
            "clearLevelTarget": "Clear target level {level}"
        },
        "es": {
            "level": "Nivel",
            "remaining": "Restante",
            "spent": "Gastado",
            "done": "Completado",
            "target": "Objetivo",
            "targetCost": "Coste del objetivo",
            "map": "Árbol",
            "table": "Tabla",
            "stats": "Estadísticas",
            "prereqs": "Requisitos",
            "autoPrereqs": "Marcar los requisitos como completados automáticamente. Los objetivos siempre los incluyen.",
            "node": "Tecnología",
            "actions": "Acciones",
            "badges": "Insignias",
            "max": "Máx.",
            "clear": "Borrar",
            "fillPrereqs": "Completar requisitos",
            "targetMax": "Objetivo máximo",
            "clearTarget": "Borrar objetivo",
            "clearDone": "Borrar progreso",
            "markDone": "Marcar como completado",
            "selectBranch": "Seleccionar rama",
            "branchControls": "Vista de la rama",
            "clearGoal": "Borrar los objetivos de esta rama",
            "branchStats": "Estadísticas de la rama",
            "statScale": "actual / objetivo / máximo",
            "prerequisiteWarnings": "Avisos de requisitos",
            "decreaseLevel": "Reducir el nivel completado de {node}",
            "increaseLevel": "Aumentar el nivel completado de {node}",
            "completedControls": "Controles del nivel completado",
            "targetsCleared": "Objetivos borrados.",
            "plannerReset": "Planificador restablecido.",
            "clearTree": "Borrar",
            "confirmClearTree": "¿Borrar todos los niveles completados y objetivos de {branch}? Las demás ramas no cambiarán.",
            "resetAll": "¿Restablecer niveles completados y objetivos de todas las ramas?",
            "clearAll": "¿Borrar objetivos de todas las ramas? Se mantendrán los niveles completados.",
            "saveShared": "Reemplazar mi plan",
            "confirmReplace": "¿Reemplazar los niveles y objetivos guardados de todas las ramas por los de este plan compartido?",
            "confirmKeep": "¿Conservar este plan compartido y eliminar la copia de seguridad de tu plan anterior?",
            "otherTab": "Otra pestaña modificó tu plan. Comparte esta copia para conservarla antes de volver a cargar.",
            "reloadPlan": "Cargar plan guardado",
            "sharedPreview": "Vista previa del plan compartido. Tu plan guardado sigue intacto.",
            "sharedLoaded": "Plan compartido cargado.",
            "restorePlan": "Restaurar mi plan",
            "dismissSharedPlan": "Cerrar el aviso del plan compartido",
            "restoreLevel": "Restaurar el nivel {level} de {node}",
            "sharedLoadFailed": "No se ha podido cargar el plan compartido.",
            "shareAll": "Compartir todo",
            "shareScope": "Compartir todas las ramas",
            "shareCopied": "Enlace de todas las ramas copiado.",
            "replaceT10": "¿Reemplazar tus niveles de Unit Special Training por los de la calculadora T10? Las demás ramas no cambiarán.",
            "t10LoadFailed": "No se han podido cargar los niveles de la calculadora T10.",
            "sharePrompt": "Copia el enlace para compartir:",
            "shareReady": "Enlace para compartir listo.",
            "statsDescription": "Bonificaciones actuales, objetivo y máximas de esta rama.",
            "branchSummary": "Tecnologías: {nodes} / niveles: {levels}",
            "unlockRequirement": "Requisitos del juego · {requirements}",
            "labLevel": "Laboratorio de nivel {level}",
            "nextLevelNeeds": "El nivel {level} requiere: {requirements}",
            "requiredNode": "{node} niv. {level}",
            "pathRecalculated": "Hemos recalculado tu ruta de investigación.",
            "restoreTargets": "Restaurar objetivos anteriores",
            "keepTargets": "Conservar nuevos objetivos",
            "saveFailed": "Este plan no se ha guardado.",
            "copyPlanLink": "Copiar enlace",
            "damagedPlan": "No se pudo leer el plan guardado.",
            "t10Unlock": "El último nodo desbloquea T10",
            "numberedLabLevel": "Laboratorio n.º {number} de nivel {level}",
            "clearNodeTarget": "Borrar el objetivo de {node}",
            "setNodeMaxTarget": "Fijar el nivel máximo como objetivo de {node}",
            "clearNodeDone": "Borrar los niveles completados de {node}",
            "completeNode": "Completar {node}",
            "openNodeRemaining": "Abrir los detalles de {node}, coste restante: {amount} insignias",
            "nodeLevel": "Niv. {done}/{max}",
            "nodeTarget": "objetivo {level}",
            "clearNode": "Borrar el progreso de {node}",
            "targetLevelCost": "Solo esta tecnología hasta el nivel {level}",
            "setTargetLevel": "Fijar el nivel {level} como objetivo",
            "branchTableTitle": "Tabla — {branch}",
            "branchStatsTitle": "Estadísticas — {branch}",
            "missingPrerequisites": "{node} tiene niveles completados, pero faltan requisitos: {requirements}.",
            "levelTableShort": "Niv.",
            "fullBranchCost": "Coste total",
            "finishBranchCost": "Para terminar",
            "levelsCompleted": "Niveles completados",
            "badgesSpent": "Insignias gastadas",
            "electricity": "Electricity",
            "zent": "Zent",
            "time": "Tiempo",
            "badgeResearch": "Investigación con insignias",
            "noBadgeResearch": "Investigación sin insignias",
            "day": "d",
            "hour": "h",
            "minute": "min",
            "second": "s",
            "openNodeDetails": "Abrir los detalles de {node}, quedan {amount} Zent",
            "researchSpeed": "Velocidad de investigación, %",
            "speedPlaceholder": "p. ej. 319",
            "speedTip": "En el juego: abre cualquier investigación, toca ⓘ junto a Duración y usa la primera línea, «Research Speed Up».",
            "speedError": "Introduce una velocidad de investigación de 0 a 1000 %.",
            "addSpeed": "Añadir velocidad de investigación",
            "speedHelp": "Dónde encontrar tu velocidad de investigación",
            "bonus": "Bonificación",
            "power": "Poder",
            "unlocks": "Desbloquea: {name}",
            "tableDescription": "Niveles de las tecnologías, objetivos y costes de recursos.",
            "manualPrereqs": "Marca los requisitos como completados a mano. Los objetivos los siguen incluyendo.",
            "allTargets": "Todos los objetivos de esta rama",
            "unlockCheck": "Estos porcentajes muestran los niveles guardados y las insignias gastadas. Comprueba el desbloqueo en el juego.",
            "openRequired": "Abrir {node}, se requiere el niv. {level}",
            "requiredLevel": "Nivel requerido: {level}",
            "replaceTarget": "¿Sustituir los objetivos de esta rama por {node} de nivel {level}?",
            "pathLevelCost": "Restante hasta el nivel {level} con los requisitos de esta rama",
            "clearLevelTarget": "Borrar el objetivo de nivel {level}"
        },
        "fr": {
            "level": "Niveau",
            "remaining": "Restant",
            "spent": "Dépensé",
            "done": "Terminé",
            "target": "Cible",
            "targetCost": "Coût de la cible",
            "map": "Arbre",
            "table": "Tableau",
            "stats": "Statistiques",
            "prereqs": "Prérequis",
            "autoPrereqs": "Marquer automatiquement les prérequis comme terminés. Les cibles les incluent toujours.",
            "node": "Technologie",
            "actions": "Actions",
            "badges": "Badges",
            "max": "Max.",
            "clear": "Effacer",
            "fillPrereqs": "Compléter les prérequis",
            "targetMax": "Cible maximale",
            "clearTarget": "Effacer la cible",
            "clearDone": "Effacer la progression",
            "markDone": "Marquer comme terminé",
            "selectBranch": "Choisir une branche",
            "branchControls": "Affichage de la branche",
            "clearGoal": "Effacer les cibles de cette branche",
            "branchStats": "Statistiques de la branche",
            "statScale": "actuel / cible / maximum",
            "prerequisiteWarnings": "Avertissements sur les prérequis",
            "decreaseLevel": "Réduire le niveau terminé de {node}",
            "increaseLevel": "Augmenter le niveau terminé de {node}",
            "completedControls": "Réglage du niveau terminé",
            "targetsCleared": "Cibles effacées.",
            "plannerReset": "Planificateur réinitialisé.",
            "clearTree": "Effacer",
            "confirmClearTree": "Effacer tous les niveaux terminés et toutes les cibles de {branch} ? Les autres branches ne changeront pas.",
            "resetAll": "Réinitialiser les niveaux terminés et les objectifs de toutes les branches ?",
            "clearAll": "Effacer les objectifs de toutes les branches ? Les niveaux terminés seront conservés.",
            "saveShared": "Remplacer mon plan",
            "confirmReplace": "Remplacer les niveaux et objectifs enregistrés de toutes les branches par ceux de ce plan partagé ?",
            "confirmKeep": "Conserver ce plan partagé et supprimer la sauvegarde de votre ancien plan ?",
            "otherTab": "Votre plan a changé dans un autre onglet. Partagez cette copie pour la conserver avant de recharger.",
            "reloadPlan": "Charger le plan enregistré",
            "sharedPreview": "Aperçu du plan partagé. Votre plan enregistré reste intact.",
            "sharedLoaded": "Plan partagé chargé.",
            "restorePlan": "Restaurer mon plan",
            "dismissSharedPlan": "Fermer le message du plan partagé",
            "restoreLevel": "Rétablir le niveau {level} de {node}",
            "sharedLoadFailed": "Impossible de charger le plan partagé.",
            "shareAll": "Tout partager",
            "shareScope": "Partager toutes les branches",
            "shareCopied": "Lien copié pour toutes les branches.",
            "replaceT10": "Remplacer vos niveaux de Unit Special Training par ceux du calculateur T10 ? Les autres branches resteront inchangées.",
            "t10LoadFailed": "Impossible de charger les niveaux du calculateur T10.",
            "sharePrompt": "Copiez le lien de partage :",
            "shareReady": "Lien de partage prêt.",
            "statsDescription": "Bonus actuels, visés et maximaux de cette branche.",
            "branchSummary": "Technologies : {nodes} / niveaux : {levels}",
            "unlockRequirement": "Conditions du jeu · {requirements}",
            "labLevel": "Laboratoire de niveau {level}",
            "nextLevelNeeds": "Le niveau {level} demande : {requirements}",
            "requiredNode": "{node} niv. {level}",
            "pathRecalculated": "Votre parcours de recherche a été recalculé.",
            "restoreTargets": "Rétablir les objectifs précédents",
            "keepTargets": "Garder les nouveaux objectifs",
            "saveFailed": "Ce plan n’est pas enregistré.",
            "copyPlanLink": "Copier le lien",
            "damagedPlan": "Impossible de lire le plan enregistré.",
            "t10Unlock": "Le dernier nœud débloque T10",
            "numberedLabLevel": "Laboratoire n° {number}, niveau {level}",
            "clearNodeTarget": "Effacer la cible de {node}",
            "setNodeMaxTarget": "Définir le niveau maximal comme cible pour {node}",
            "clearNodeDone": "Effacer les niveaux terminés de {node}",
            "completeNode": "Terminer {node}",
            "openNodeRemaining": "Ouvrir les détails de {node}, coût restant : {amount} badges",
            "nodeLevel": "Niv. {done}/{max}",
            "nodeTarget": "cible {level}",
            "clearNode": "Effacer la progression de {node}",
            "targetLevelCost": "Ce nœud seul jusqu’au niv. {level}",
            "setTargetLevel": "Définir le niveau {level} comme cible",
            "branchTableTitle": "Tableau — {branch}",
            "branchStatsTitle": "Statistiques — {branch}",
            "missingPrerequisites": "Des niveaux de {node} sont terminés, mais il manque des prérequis : {requirements}.",
            "levelTableShort": "Niv.",
            "fullBranchCost": "Coût total",
            "finishBranchCost": "Pour terminer",
            "levelsCompleted": "Niveaux terminés",
            "badgesSpent": "Badges dépensés",
            "electricity": "Electricity",
            "zent": "Zent",
            "time": "Temps",
            "badgeResearch": "Recherches avec badges",
            "noBadgeResearch": "Recherches sans badges",
            "day": "j",
            "hour": "h",
            "minute": "min",
            "second": "s",
            "openNodeDetails": "Ouvrir les détails de {node}, {amount} Zent restants",
            "researchSpeed": "Vitesse de recherche, %",
            "speedPlaceholder": "p. ex. 319",
            "speedTip": "Dans le jeu : ouvrez une recherche, touchez ⓘ à côté de Durée et utilisez la première ligne, « Research Speed Up ».",
            "speedError": "Saisissez une vitesse de recherche de 0 à 1000 %.",
            "addSpeed": "Ajouter la vitesse de recherche",
            "speedHelp": "Où trouver votre vitesse de recherche",
            "bonus": "Bonus",
            "power": "Puissance",
            "unlocks": "Débloque : {name}",
            "tableDescription": "Niveaux des technologies, cibles et coûts en ressources.",
            "manualPrereqs": "Indiquez vous-même les prérequis terminés. Les cibles les incluent toujours.",
            "allTargets": "Toutes les cibles de cette branche",
            "unlockCheck": "Ces pourcentages indiquent les niveaux enregistrés et les badges dépensés. Vérifiez le déblocage en jeu.",
            "openRequired": "Ouvrir {node}, niv. {level} requis",
            "requiredLevel": "Niv. {level} requis",
            "replaceTarget": "Remplacer les cibles de cette branche par {node} niv. {level} ?",
            "pathLevelCost": "Reste jusqu’au niv. {level}, prérequis de cette branche inclus",
            "clearLevelTarget": "Effacer la cible de niveau {level}"
        }
    };
    var plannerStatStrings = {
        "es": {
            "troop-atk": "Ataque de las tropas",
            "troop-def": "Defensa de las tropas",
            "troop-training-speed": "Velocidad de entrenamiento de tropas",
            "rider-atk": "Ataque de los Riders",
            "assaulter-atk": "Ataque de los Assaulters",
            "shooter-atk": "Ataque de los Shooters",
            "rider-def": "Defensa de los Riders",
            "assaulter-def": "Defensa de los Assaulters",
            "shooter-def": "Defensa de los Shooters",
            "march-speed": "Velocidad de marcha",
            "destruction-value": "Valor de destrucción",
            "troop-hp": "Vida de las tropas",
            "unlock": "Desbloqueo",
            "city-wall-durability-recovery-rate": "Velocidad de recuperación de la durabilidad de la muralla",
            "troop-atk-in-siege-defenses": "Ataque de las tropas al defender un asedio",
            "troop-def-in-siege-defenses": "Defensa de las tropas al defender un asedio",
            "shooter-training-speed": "Velocidad de entrenamiento de Shooters",
            "assaulter-training-speed": "Velocidad de entrenamiento de Assaulters",
            "rider-training-speed": "Velocidad de entrenamiento de Riders",
            "perished-to-seriously-injured-ratio": "Proporción de bajas mortales convertidas en heridos graves",
            "troop-atk-in-siege-assaults": "Ataque de las tropas al atacar en un asedio",
            "troop-def-in-siege-assaults": "Defensa de las tropas al atacar en un asedio",
            "troop-load": "Capacidad de carga de las tropas",
            "rider-hp": "Vida de los Riders",
            "assaulter-hp": "Vida de los Assaulters",
            "shooter-hp": "Vida de los Shooters",
            "hospitals-capacity": "Capacidad del hospital",
            "fatality": "Letalidad",
            "healing-speed": "Velocidad de curación",
            "troop-size": "Tamaño de las tropas",
            "food-gathering-speed": "Velocidad de recolección de comida",
            "wood-gathering-speed": "Velocidad de recolección de madera",
            "zent-gathering-speed": "Velocidad de recolección de Zent",
            "electricity-gathering-speed": "Velocidad de recolección de Electricity",
            "all-points": "Todos los puntos",
            "unit-training-volume": "Cantidad de unidades por entrenamiento",
            "resource-gathering-driven-points": "Puntos por recolectar recursos",
            "modification-blueprint-usage-points": "Puntos por usar Modification Blueprints",
            "golden-wrench-usage-points": "Puntos por usar Golden Wrenches",
            "structure-power-driven-points": "Puntos por poder de edificios",
            "tech-power-driven-points": "Puntos por poder de investigación",
            "power-core-usage-points": "Puntos por usar Power Cores",
            "creep-kill-driven-points": "Puntos por eliminar enemigos del mapa",
            "training-driven-points": "Puntos por entrenamiento",
            "hero-recruiting-driven-points": "Puntos por reclutar héroes",
            "enemy-kill-driven-points": "Puntos por eliminar enemigos",
            "all-heroes-atk": "Ataque de todos los héroes",
            "all-heroes-def": "Defensa de todos los héroes",
            "blood-rose-heroes-atk": "Ataque de los héroes de Blood Rose",
            "wings-of-dawn-heroes-atk": "Ataque de los héroes de Wings of Dawn",
            "guard-of-order-heroes-atk": "Ataque de los héroes de Guard of Order",
            "exploration-idle-exp-gains": "EXP obtenida de la exploración inactiva",
            "blood-rose-heroes-def": "Defensa de los héroes de Blood Rose",
            "wings-of-dawn-heroes-def": "Defensa de los héroes de Wings of Dawn",
            "guard-of-order-heroes-def": "Defensa de los héroes de Guard of Order",
            "units-led-per-hero": "Unidades dirigidas por héroe",
            "troop-dmg": "Daño de las tropas",
            "troop-dmg-resistance": "Resistencia al daño de las tropas",
            "food-production-speed": "Velocidad de producción de comida",
            "wood-production-speed": "Velocidad de producción de madera",
            "residence-s-zent-production-speed": "Velocidad de producción de Zent de las residencias",
            "steel-production-speed": "Velocidad de producción de Steel",
            "wind-turbine-production-speed": "Velocidad de producción de las turbinas eólicas",
            "steel-plant-amount": "Cantidad de Steel Plants",
            "construction-speed": "Velocidad de construcción",
            "research-speed": "Velocidad de investigación",
            "max-reservists": "Máximo de reservistas",
            "field-troop-atk": "Ataque de las tropas en campo abierto",
            "field-troop-def": "Defensa de las tropas en campo abierto",
            "new-structure": "Nuevo edificio",
            "unit-training-speed": "Velocidad de entrenamiento de unidades",
            "team-dmg": "Daño del equipo",
            "team-dmg-reduction": "Reducción del daño recibido por el equipo",
            "team-health": "Vida del equipo",
            "team-up-atk": "Ataque en cooperación",
            "team-up-def": "Defensa en cooperación",
            "reduces-minimum-rally-launching-time": "Reducción del tiempo mínimo para iniciar una concentración",
            "troop-atk-siege-defenses": "Ataque de las tropas al defender un asedio",
            "troop-def-siege-defenses": "Defensa de las tropas al defender un asedio",
            "troop-atk-siege-assaults": "Ataque de las tropas al atacar en un asedio",
            "troop-def-siege-assaults": "Defensa de las tropas al atacar en un asedio",
            "assaulter-training-volume": "Cantidad de Assaulters por entrenamiento",
            "rider-training-volume": "Cantidad de Riders por entrenamiento",
            "shooter-training-volume": "Cantidad de Shooters por entrenamiento",
            "farm-storage": "Almacenamiento de granjas",
            "lumberyards-storage": "Almacenamiento de aserraderos",
            "reduces-resource-used-for-assaulter-training": "Reducción de recursos para entrenar Assaulters",
            "reduces-resource-used-for-rider-training": "Reducción de recursos para entrenar Riders",
            "reduces-resource-used-for-shooter-training": "Reducción de recursos para entrenar Shooters",
            "residences-zent-production-speed": "Velocidad de producción de Zent de las residencias",
            "residences-zent-storage": "Almacenamiento de Zent de las residencias",
            "resource-protection": "Protección de recursos",
            "resource-protection-cap": "Límite de protección de recursos",
            "unit-cap": "Límite de unidades",
            "wind-turbine-yield-h": "Producción de turbinas eólicas",
            "wind-turbines-storage": "Almacenamiento de turbinas eólicas",
            "zent-yields-bonus": "Bonificación de producción de Zent"
        },
        "fr": {
            "troop-atk": "Attaque des troupes",
            "troop-def": "Défense des troupes",
            "troop-training-speed": "Vitesse d’entraînement des troupes",
            "rider-atk": "Attaque des Riders",
            "assaulter-atk": "Attaque des Assaulters",
            "shooter-atk": "Attaque des Shooters",
            "rider-def": "Défense des Riders",
            "assaulter-def": "Défense des Assaulters",
            "shooter-def": "Défense des Shooters",
            "march-speed": "Vitesse de marche",
            "destruction-value": "Valeur de destruction",
            "troop-hp": "Points de vie des troupes",
            "unlock": "Déblocage",
            "city-wall-durability-recovery-rate": "Vitesse de récupération de la durabilité de la muraille",
            "troop-atk-in-siege-defenses": "Attaque des troupes en défense de siège",
            "troop-def-in-siege-defenses": "Défense des troupes en défense de siège",
            "shooter-training-speed": "Vitesse d’entraînement des Shooters",
            "assaulter-training-speed": "Vitesse d’entraînement des Assaulters",
            "rider-training-speed": "Vitesse d’entraînement des Riders",
            "perished-to-seriously-injured-ratio": "Proportion de morts convertis en blessés graves",
            "troop-atk-in-siege-assaults": "Attaque des troupes à l’assaut d’un siège",
            "troop-def-in-siege-assaults": "Défense des troupes à l’assaut d’un siège",
            "troop-load": "Capacité de charge des troupes",
            "rider-hp": "Points de vie des Riders",
            "assaulter-hp": "Points de vie des Assaulters",
            "shooter-hp": "Points de vie des Shooters",
            "hospitals-capacity": "Capacité de l’hôpital",
            "fatality": "Létalité",
            "healing-speed": "Vitesse de soin",
            "troop-size": "Effectif des troupes",
            "food-gathering-speed": "Vitesse de récolte de nourriture",
            "wood-gathering-speed": "Vitesse de récolte de bois",
            "zent-gathering-speed": "Vitesse de récolte de Zent",
            "electricity-gathering-speed": "Vitesse de collecte d’Electricity",
            "all-points": "Tous les points",
            "unit-training-volume": "Nombre d’unités par entraînement",
            "resource-gathering-driven-points": "Points de récolte de ressources",
            "modification-blueprint-usage-points": "Points d’utilisation de Modification Blueprints",
            "golden-wrench-usage-points": "Points d’utilisation de Golden Wrenches",
            "structure-power-driven-points": "Points de puissance des bâtiments",
            "tech-power-driven-points": "Points de puissance de recherche",
            "power-core-usage-points": "Points d’utilisation de Power Cores",
            "creep-kill-driven-points": "Points d’élimination d’ennemis sur la carte",
            "training-driven-points": "Points d’entraînement",
            "hero-recruiting-driven-points": "Points de recrutement de héros",
            "enemy-kill-driven-points": "Points d’élimination d’ennemis",
            "all-heroes-atk": "Attaque de tous les héros",
            "all-heroes-def": "Défense de tous les héros",
            "blood-rose-heroes-atk": "Attaque des héros de Blood Rose",
            "wings-of-dawn-heroes-atk": "Attaque des héros de Wings of Dawn",
            "guard-of-order-heroes-atk": "Attaque des héros de Guard of Order",
            "exploration-idle-exp-gains": "EXP gagnée en exploration inactive",
            "blood-rose-heroes-def": "Défense des héros de Blood Rose",
            "wings-of-dawn-heroes-def": "Défense des héros de Wings of Dawn",
            "guard-of-order-heroes-def": "Défense des héros de Guard of Order",
            "units-led-per-hero": "Unités commandées par héros",
            "troop-dmg": "Dégâts des troupes",
            "troop-dmg-resistance": "Résistance aux dégâts des troupes",
            "food-production-speed": "Vitesse de production de nourriture",
            "wood-production-speed": "Vitesse de production de bois",
            "residence-s-zent-production-speed": "Vitesse de production de Zent des résidences",
            "steel-production-speed": "Vitesse de production de Steel",
            "wind-turbine-production-speed": "Vitesse de production des éoliennes",
            "steel-plant-amount": "Nombre de Steel Plants",
            "construction-speed": "Vitesse de construction",
            "research-speed": "Vitesse de recherche",
            "max-reservists": "Nombre maximal de réservistes",
            "field-troop-atk": "Attaque des troupes en campagne",
            "field-troop-def": "Défense des troupes en campagne",
            "new-structure": "Nouveau bâtiment",
            "unit-training-speed": "Vitesse d’entraînement des unités",
            "team-dmg": "Dégâts de l’équipe",
            "team-dmg-reduction": "Réduction des dégâts subis par l’équipe",
            "team-health": "PV de l’équipe",
            "team-up-atk": "Attaque en coopération",
            "team-up-def": "Défense en coopération",
            "reduces-minimum-rally-launching-time": "Réduction du délai minimal de lancement d’un ralliement",
            "troop-atk-siege-defenses": "Attaque des troupes en défense de siège",
            "troop-def-siege-defenses": "Défense des troupes en défense de siège",
            "troop-atk-siege-assaults": "Attaque des troupes à l’assaut d’un siège",
            "troop-def-siege-assaults": "Défense des troupes à l’assaut d’un siège",
            "assaulter-training-volume": "Nombre d’Assaulters par entraînement",
            "rider-training-volume": "Nombre de Riders par entraînement",
            "shooter-training-volume": "Nombre de Shooters par entraînement",
            "farm-storage": "Stockage des fermes",
            "lumberyards-storage": "Stockage des scieries",
            "reduces-resource-used-for-assaulter-training": "Réduction des ressources pour entraîner les Assaulters",
            "reduces-resource-used-for-rider-training": "Réduction des ressources pour entraîner les Riders",
            "reduces-resource-used-for-shooter-training": "Réduction des ressources pour entraîner les Shooters",
            "residences-zent-production-speed": "Vitesse de production de Zent des résidences",
            "residences-zent-storage": "Stockage de Zent des résidences",
            "resource-protection": "Protection des ressources",
            "resource-protection-cap": "Plafond de protection des ressources",
            "unit-cap": "Limite d’unités",
            "wind-turbine-yield-h": "Production des éoliennes",
            "wind-turbines-storage": "Stockage des éoliennes",
            "zent-yields-bonus": "Bonus de production de Zent"
        }
    };
    if (!data || !Array.isArray(data.branches)) {
        return;
    }

    // Frozen Share v3 slots. Append new rows at the end, even for an existing branch.
    // Never renumber or reuse a slot. Display order and names do not affect links.
    var shareSlots = [
        "unit-special-training fire-up armor-upgrade fast-production mobility-enhancement melee-combat weapon-upgrading stronger-armor shield-upgrade camo-coating propulsion fast-production-2 fire-up-2 armor-upgrade-2 demolition-crew mobility-enhancement-2 melee-combat-2 weapon-upgrading-2 stronger-armor-2 shield-upgrade-2 camo-coating-2 recharge-shield unit-special-training",
        "army-building combat-policy interceptions field-training camo-coating demolition-crew alloy-plate enhanced-armour aerocraft-material mobility-enhancement melee-combat weapon-upgrading stronger-armor shield-upgrade tactical-cover joint-operation mobile-defense combat-policy-2 interceptions-2 field-training-2 camo-coating-2 fire-up armor-upgrade recharge-shield",
        "field field-training camo-coating mobility-enhancement melee-combat weapon-upgrading target-training arms-assembly quick-assembly stronger-armor shield-upgrade tactical-cover field-training-2 camo-coating-2 recharge-shield",
        "peace-shield auto-repair combat-policy interceptions mobility-enhancement melee-combat weapon-upgrading quick-assembly arms-assembly target-training urgent-rescue stronger-armor shield-upgrade tactical-cover combat-policy-2 interceptions-2 recharge-shield",
        "siege-to-seize demolition-crew joint-operation mobile-defense mobility-enhancement melee-combat weapon-upgrading load-module propulsion quick-assembly arms-assembly target-training demolition-crew-2 stronger-armor shield-upgrade tactical-cover joint-operation-2 mobile-defense-2 recharge-shield",
        "military-strategies fire-up armor-upgrade joint-operation mobile-defense combat-policy interceptions demolition-crew quick-assembly arms-assembly target-training recharge-shield fire-up-2 armor-upgrade-2 field-training camo-cloating alloy-plate enhanced-armor aerocraft-material",
        "fully-armed-alliance mechanical-repair piercing-shot tough-shield bazooka hold-fast circuitous-tactics alloy-composite peace-breaker annihilation riders-attack-training assaulters-attack-training shooters-attack-training riders-defense-training assaulters-defense-training shooters-defense-training mechanical-repair-2 repair-kit move-out",
        "alliance-recognition collect-wood zent-gatherer premium-rewards event-expert augmented-engine transport-capacity-up production-line-expansion fast-production super-rewards incentive-gathering incentive-modified-vehicle incentive-development incentive-equipment incentive-creeps incentive-training incentive-recruiting incentive-killing event-king one-more",
        "hero-training atk-spec-1 str-train-1 rose-bloom morning-star light-of-order resource-gathering-1 rose-barrier dawns-light shield-of-order cockpit resource-gathering-2 atk-spec-2 str-train-2",
        "shooter-training combat-policy interceptions weapon-upgrading-lab-26 tactical-cover-lab-26 alert-formation-lab-26 joint-operation mobile-defense field-training camo-coating weapon-upgrading-lab-28 tactical-cover-lab-28 alert-formation-lab-29",
        "rider-training combat-policy interceptions mobility-enhancement-lab-26 stronger-armor-lab-26 hybrid-armor-lab-26 joint-operation mobile-defense field-training camo-coating mobility-enhancement-lab-28 stronger-armor-lab-28 hybrid-armor-lab-29",
        "assaulter-training combat-policy interceptions melee-combat-lab-26 shield-upgrade-lab-26 alloy-shield-lab-26 joint-operation mobile-defense field-training camo-coating melee-combat-lab-28 shield-upgrade-lab-28 alloy-shield-lab-29",
        "tactical-master fire-up armor-upgrade rose-bloom morning-star light-of-order rose-barrier dawn-s-light shield-of-order rapid-casualty-care joint-operation combat-policy field-training mobile-defense interceptions camo-coating recharge-shield rose-bloom-2 morning-star-2 light-of-order-2 rose-barrier-2 dawn-s-light-2 shield-of-order-2 propulsion destruction-crew joint-operation-2 combat-policy-2 field-training-2 mobile-defense-2 interceptions-2 camo-coating-2 recharge-shield-2 crippling-strike bulwark",
        "steel-age steel-plant farming-technology-1 woodcutter-1 house-renovation-1 smelting-1 wind-drive-1 production-boost-1 emergency-center rapid-casualty-care-1 critical-care-bed-1 skillful-craftsman parallel-work rapid-casualty-care-2 critical-care-bed-2 production-boost-2 farming-technology-2 woodcutter-2 house-renovation-2 smelting-2 wind-drive-2 reservist-camp rapid-casualty-care-3 critical-care-bed-3 combat-readiness",
        "leaders-will rapid-response joint-operation combat-policy field-training mobile-defense interceptions camo-coating concentrated-fire driving-skills fighting-skills shooting-skills motorcycle-enhancement shield-enhancement armor-enhancement formation-defense rose-bloom morning-star light-of-order rose-barrier dawns-light shield-of-order work-as-one heavy-artillery heavy-armor urgent-rally",
        "new-home wind-power stacking-technique stock-management-1 shooter-camp underground-deal-1 house-renovation stock-management-2 fast-drive mechanical-parts food-production stock-management-3 wood-harvest vehicle-parts wood-harvest-2 underground-deal-2 wind-power-2 house-renovation-2 advanced-mathematics-1 fast-drive-2 skillful-craftsman-1 stock-management-4 food-production-2 food-gathering advanced-mathematics-1-2 wood-harvest-3 multitasking rider-camp engine-upgrading wind-power-3 food-production-3 wood-harvest-4 assembly-tech emergency-training firearms-assembly firearms-upgrading fighting-skills-1 equipment-enhancement-1 gun-sight-1 multitasking-2 food-gathering-2 wind-power-4 food-production-4 advanced-mathematics-2 skillful-craftsman-2 assembly-tech-2 emergency-training-2 firearms-assembly-2 self-defense-tricks explosion-proof-armor tactical-cover",
        "shelter-building farming-technology woodcutter food-warehouse centralized-storage skillful-craftsman-1 lead-battery wind-drive-1 anti-theft quick-harvest gold-panning farming-technology-2 woodcutter-2 food-warehouse-2 centralized-storage-2 parallel-work-1 lead-battery-2 wind-drive-1-2 skillful-craftsman-1-2",
        "elite-troops fire-up armor-upgrade quick-assembly arms-assembly target-training field-training camo-coating mobility-enhancement melee-combat weapon-upgrading stronger-armor shield-upgrade tactical-cover demolition-crew quick-assembly-2 arms-assembly-2 target-training-2 joint-operation mobile-defense combat-policy interceptions",
        "hq-management anti-theft photovoltaics storage-battery quick-harvest gold-panning rapid-casualty-care farming-technology woodcutter food-warehouse centralized-storage parallel-work-1 skillful-craftsman-1 anti-theft-2 house-renovation wind-drive-1 safe-box lead-battery photovoltaics-2 storage-battery-2 hospital-expansion",
        "rapid-growth house-renovation wind-drive-1 safe-box lead-battery photovoltaics storage-battery skillful-craftsman-1 quick-harvest gold-panning parallel-work-1 farming-technology woodcutter food-warehouse centralized-storage skillful-craftsman-1-2 hospital-expansion",
        "army-expansion troop-expansion driving-skills fighting-skills shooting-skills rider-camp-expansion assaulter-camp-expansion shooter-camp-expansion troop-expansion-2 motorcycle-enhancement shield-enhancement armor-enhancement rider-rapid-training assaulter-rapid-training shooter-rapid-training troop-expansion-3 rider-training-optimization assaulter-training-optimization shooter-training-optimization troop-expansion-4 rider-rapid-training-2 assaulter-rapid-training-2 shooter-rapid-training-2 rider-camp-expansion-2 assaulter-camp-expansion-2 shooter-camp-expansion-2 troop-expansion-5"
    ].flatMap(function (row) {
        var ids = row.split(" ");
        var branch = ids.shift();
        return ids.map(function (id) { return nodeKey(branch, id); });
    });
    var branches = data.branches;
    var branchById = new Map(branches.map(function (branch) {
        return [branch.id, branch];
    }));
    // Presentation order only: storage and share codecs keep the source IDs/order.
    var displayBranchIds = ["hero-training", "military-strategies", "siege-to-seize", "peace-shield", "field", "army-building", "alliance-recognition", "fully-armed-alliance", "unit-special-training", "rider-training", "assaulter-training", "shooter-training", "steel-age", "tactical-master", "leaders-will", "new-home", "shelter-building", "elite-troops", "hq-management", "rapid-growth", "army-expansion"];
    var orderedBranches = displayBranchIds.map(function (id) { return branchById.get(id); }).filter(Boolean).concat(branches.filter(function (branch) {
        return displayBranchIds.indexOf(branch.id) === -1;
    }));
    var displayBranches = orderedBranches.filter(function (branch) { return branch.totalBadges > 0; }).concat(orderedBranches.filter(function (branch) { return !branch.totalBadges; }));
    var nodeByKey = new Map();
    var branchMaps = new Map();

    // June–Nov 11 v3 saves and v2 links maxed every parent. These are the
    // 14 trees shipped then and the only parent lists that differ from Nov 12
    // (ce201efa, 58bf8577). Never apply this graph to new plans or Done.
    var preNovemberParents = {
        "unit-special-training": {},
        "army-building": {
            "field-training": ["combat-policy", "interceptions"],
            "camo-coating": ["combat-policy", "interceptions"],
            "mobility-enhancement": ["alloy-plate", "enhanced-armour"],
            "weapon-upgrading": ["enhanced-armour", "aerocraft-material"],
            "stronger-armor": ["mobility-enhancement", "melee-combat"],
            "tactical-cover": ["melee-combat", "weapon-upgrading"],
            "combat-policy-2": ["joint-operation", "mobile-defense"],
            "interceptions-2": ["joint-operation", "mobile-defense"],
            "field-training-2": ["combat-policy-2", "interceptions-2"],
            "camo-coating-2": ["combat-policy-2", "interceptions-2"],
            "fire-up": ["field-training-2", "camo-coating-2"],
            "armor-upgrade": ["field-training-2", "camo-coating-2"]
        },
        "field": {},
        "peace-shield": {},
        "siege-to-seize": {},
        "military-strategies": {},
        "fully-armed-alliance": {
            "mechanical-repair-2": ["riders-defense-training", "assaulters-defense-training"]
        },
        "alliance-recognition": {},
        "hero-training": {
            "rose-bloom": ["atk-spec-1", "str-train-1"],
            "light-of-order": ["atk-spec-1", "str-train-1"]
        },
        "shooter-training": {},
        "rider-training": {},
        "assaulter-training": {},
        "tactical-master": {
            "recharge-shield": ["interceptions", "mobile-defense", "camo-coating"]
        },
        "steel-age": {}
    };

    branches.forEach(function (branch) {
        var nodes = new Map();
        branch.nodes.forEach(function (node) {
            nodes.set(node.id, node);
            nodeByKey.set(nodeKey(branch.id, node.id), { branch: branch, node: node });
        });
        branchMaps.set(branch.id, nodes);
    });

    var state = {
        activeBranchId: branches[0] ? branches[0].id : null,
        view: "tree",
        autoParents: true,
        statsOpen: false,
        levels: {},
        // Only goals are user choices. Targets also include the derived path.
        goals: {},
        previousTargets: {},
        targets: {},
        selectedKey: null,
        mobileSheet: null
    };

    var refs = {
        branchSummary: document.querySelector("[data-branch-summary]"),
        overviewPanel: document.querySelector("#branch-overview"),
        overviewButton: document.querySelector("[data-show-overview]"),
        overviewBack: document.querySelector("[data-close-overview]"),
        branchLayout: document.querySelector(".planner-layout"),
        branchOverview: document.querySelector("[data-branch-overview]"),
        promo: document.querySelector(".planner-shell > .ldshop-promo-wrap"),
        promoHome: document.querySelector(".planner-shell > .planner-related"),
        warningPanel: document.querySelector("[data-warning-panel]"),
        statPanel: document.querySelector("[data-stat-panel]"),
        workspace: document.querySelector(".planner-workspace"),
        plannerView: document.querySelector("[data-planner-view]"),
        branchSelect: document.querySelector("[data-branch-select]"),
        branchMenuButton: document.querySelector("[data-branch-menu-button]"),
        branchMenu: document.querySelector("[data-branch-menu]"),
        copyShare: document.querySelector("[data-copy-share]"),
        clearTargets: document.querySelector("[data-clear-targets]"),
        resetPlanner: document.querySelector("[data-reset-planner]"),
        shareStatus: document.querySelector("[data-share-status]"),
        drawer: document.querySelector("[data-node-drawer]"),
        drawerContent: document.querySelector("[data-drawer-content]"),
        mobileSheet: document.querySelector("[data-mobile-sheet]"),
        mobileSheetContent: document.querySelector("[data-mobile-sheet-content]")
    };

    init();

    function init() {
        var hadSavedProgress = loadState();
        sharedBackup = readJsonStorage(BACKUP_STORAGE_KEY);
        if (!sharedBackup || sharedBackup.v !== 3) sharedBackup = null;
        var draft = readPreview();
        if (draft && !sharedBackup) {
            sharedBackup = draft.original;
            loadedPlan = draft.base;
            preview = true;
            applySavedState(draft.plan);
        }
        renderShareStatus();
        var imported = importShareState();
        var loadedSharedPlan = imported || preview;
        if (!loadedSharedPlan && loadedPlan && loadedPlan.v === 3 && !loadedPlan.goals &&
            Object.keys(loadedPlan.targets || {}).length) {
            saveState();
        }
        var requestedBranch = new URLSearchParams(window.location.search).get("branch");
        if (!imported && branchById.has(requestedBranch)) {
            state.activeBranchId = requestedBranch;
        }
        // A resumed tab preview remains editable. Follow new direct links in
        // that preview without changing personal progress or replaying the hash.
        if (!imported) importT10Levels();
        entryMode = loadedSharedPlan ? "shared" : (hadSavedProgress ? "saved" : "new");
        window.addEventListener("storage", function (event) {
            if (event.key === STORAGE_KEY || event.key === null) syncSavedPlan();
        });
        function flushPendingWrites() {
            pendingWrites.forEach(function (run) { run(); });
        }
        window.addEventListener("pagehide", flushPendingWrites);
        // A closing tab can become hidden without dispatching pagehide.
        window.addEventListener("visibilitychange", function () {
            if (document.hidden) flushPendingWrites();
        });
        window.addEventListener("pageshow", syncSavedPlan);
        window.addEventListener("focus", syncSavedPlan);
        initResearchSpeed();
        bindActions();
        render();
    }

    // Same accepted notation and per-level rounding as the HQ calculator.
    function parseResearchSpeed(value) {
        var raw = value.trim().replace(/%$/, "").trim().replace(",", ".");
        if (!/^\d+(?:\.\d+)?$/.test(raw)) return null;
        var speed = Number(raw);
        return Number.isFinite(speed) && speed >= 0 && speed <= 1000 ? speed : null;
    }

    function researchSeconds(seconds, speed) {
        return Math.floor(seconds * 100 / (100 + speed));
    }

    function initResearchSpeed() {
        document.querySelector(".planner-branch-controls").insertAdjacentHTML("afterend", [
            '<div class="planner-speed"><div class="planner-speed-label"><label for="research-speed">', escapeHtml(plannerText("researchSpeed")), '</label>',
            '<details class="planner-speed-tip"><summary aria-label="', escapeAttr(plannerText("speedHelp")), '">ⓘ</summary><p>', escapeHtml(plannerText("speedTip")), '</p></details></div>',
            '<input id="research-speed" type="text" inputmode="decimal" autocomplete="off" placeholder="', escapeAttr(plannerText("speedPlaceholder")), '" aria-describedby="research-speed-error">',
            '<p id="research-speed-error" hidden>', escapeHtml(plannerText("speedError")), '</p></div>'
        ].join(""));
        refs.speedInput = document.querySelector("#research-speed");
        refs.speedError = document.querySelector("#research-speed-error");
        try {
            var saved = localStorage.getItem(SPEED_STORAGE_KEY);
            if (saved !== null && parseResearchSpeed(saved) !== null) refs.speedInput.value = saved;
        } catch (error) { /* Storage is optional. */ }
        researchSpeed = parseResearchSpeed(refs.speedInput.value);
        // A blur between pointerdown and click must not replace the pressed
        // control. Also cover a debounce that expires during a long press.
        var pressing = false;
        var finishTimer;
        function commitSpeed(event) {
            if (pressing) return;
            if (event && event.relatedTarget) {
                // Let Tab land before render takes the focus snapshot.
                window.clearTimeout(updateResearchSpeed.timer);
                updateResearchSpeed.timer = window.setTimeout(updateResearchSpeed, 0);
            } else {
                updateResearchSpeed();
            }
        }
        document.addEventListener("pointerdown", function (event) {
            if (document.activeElement === refs.speedInput && event.target !== refs.speedInput) {
                pressing = true;
                window.clearTimeout(finishTimer);
                window.clearTimeout(updateResearchSpeed.timer);
            }
        }, true);
        function finishPress(event) {
            if (!pressing) return;
            window.clearTimeout(finishTimer);
            // A drag or native control can release without dispatching click.
            finishTimer = window.setTimeout(function () {
                pressing = false;
                updateResearchSpeed();
            }, event.type === "pointerup" ? 500 : 0);
        }
        document.addEventListener("pointerup", finishPress, true);
        document.addEventListener("pointercancel", finishPress, true);
        document.addEventListener("click", finishPress, true);
        refs.speedInput.addEventListener("input", function () {
            window.clearTimeout(updateResearchSpeed.timer);
            // A trailing decimal separator is still being typed; retain valid times.
            if (/^\d+[.,]$/.test(refs.speedInput.value.trim())) return;
            updateResearchSpeed.timer = window.setTimeout(commitSpeed, 500);
        });
        refs.speedInput.addEventListener("blur", commitSpeed);
        document.addEventListener("click", function (event) {
            if (!event.target.closest('[data-add-speed]')) return;
            if (state.selectedKey) closeDrawer();
            if (state.mobileSheet) closeMobileSheet();
            refs.speedInput.focus();
        });
    }

    function updateResearchSpeed() {
        window.clearTimeout(updateResearchSpeed.timer);
        var previousSpeed = researchSpeed;
        var raw = refs.speedInput.value;
        researchSpeed = parseResearchSpeed(raw.replace(/[.,]$/, ""));
        var invalid = raw.trim() !== "" && researchSpeed === null;
        refs.speedError.hidden = !invalid;
        refs.speedInput.setAttribute("aria-invalid", String(invalid));
        try {
            if (researchSpeed === null) localStorage.removeItem(SPEED_STORAGE_KEY);
            else localStorage.setItem(SPEED_STORAGE_KEY, String(researchSpeed));
        } catch (error) { /* Storage is optional. */ }
        if (previousSpeed !== researchSpeed) {
            if (undoPlan) delete undoPlan.checkedLevel;
            render();
        }
    }

    function speedPrompt() {
        return researchSpeed === null ? '<button type="button" class="planner-speed-prompt" data-add-speed>' + resourceIcon("time") + escapeHtml(plannerText("addSpeed")) + '</button>' : "";
    }

    function bindActions() {
        var speedTips = Array.from(document.querySelectorAll(".planner-speed-tip"));
        document.addEventListener("click", function (event) {
            speedTips.forEach(function (tip) {
                if (!tip.querySelector("summary").contains(event.target)) tip.open = false;
            });
        }, true); // Also close for toolbar clicks that stop bubbling.
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") speedTips.forEach(function (tip) { tip.open = false; });
        });
        refs.overviewButton.hidden = false;
        refs.overviewButton.addEventListener("click", function () {
            if (refs.overviewPanel.hidden) trackPlannerNavigation("overview_open");
            setOverviewVisible(refs.overviewPanel.hidden);
        });
        refs.overviewBack.addEventListener("click", function () {
            setOverviewVisible(false);
        });
        document.addEventListener("keydown", function (event) {
            if (isPlannerModalOpen()) return;
            if (event.key === "Escape" && !refs.branchMenu.hidden) {
                refs.branchMenu.hidden = true;
                refs.branchMenuButton.setAttribute("aria-expanded", "false");
                refs.branchMenuButton.focus();
            } else if (event.key === "Escape" && !refs.overviewPanel.hidden) {
                setOverviewVisible(false);
            }
        });
        refs.shareStatus.addEventListener("click", function (event) {
            if (event.target.closest("[data-reset-damaged]")) {
                refs.resetPlanner.click();
                return;
            }
            if (event.target.closest("[data-reload-plan]")) {
                syncSavedPlan(true);
                return;
            }
            if (event.target.closest("[data-restore-targets], [data-keep-targets]")) {
                rememberChange();
                if (event.target.closest("[data-restore-targets]")) {
                    Object.assign(state.goals, state.previousTargets);
                    rebuildTargets();
                }
                state.previousTargets = {};
                saveState();
                renderShareStatus();
                render();
                return;
            }
            if (event.target.closest("[data-restore-plan]")) {
                restoreSharedBackup();
                return;
            }
            if (event.target.closest("[data-use-shared]")) {
                if (!sharedBackup) return;
                // Confirm against the latest personal plan. A change during
                // confirmation must still fail the comparison inside write().
                var base = loadedPlan;
                if (preview) {
                    try {
                        var latest = readStoredPlan();
                        if (typeof latest !== "string") base = latest;
                    } catch (error) { /* Keep the last known base. */ }
                }
                if (!window.confirm(plannerText(preview ? "confirmReplace" : "confirmKeep"))) return;
                loadedPlan = base;
                saveState(function (ok) {
                    if (ok) {
                        finishPreview();
                        refs.copyShare.focus();
                    }
                }, "replace");
            }
        });
        document.querySelector("[data-planner-more]").addEventListener("click", function (event) { openMobileSheet("actions", event.currentTarget); });
        refs.copyShare.textContent = plannerText("shareAll");
        refs.copyShare.title = plannerText("shareScope");
        refs.copyShare.addEventListener("click", function () {
            copyShareLink();
        });
        refs.clearTargets.addEventListener("click", function () {
            if (!Object.keys(state.targets).length || !window.confirm(plannerText("clearAll"))) return;
            rememberChange();
            clearAllTargets();
            saveState();
            render();
            setStatus(plannerText("targetsCleared"));
        });
        refs.resetPlanner.addEventListener("click", function () {
            var repair = !preview && typeof loadedPlan === "string";
            if ((!repair && !hasPlannerProgress()) || !window.confirm(plannerText("resetAll"))) return;
            if (hasPlannerProgress()) rememberChange();
            state.levels = {};
            clearAllTargets();
            state.selectedKey = null;
            saveState(function (ok) {
                if (!ok) return;
                setStatus(plannerText("plannerReset"));
                if (repair) refs.copyShare.focus();
            }, repair ? "repair" : undefined);
            render();
            closeDrawer();
        });
        refs.branchSelect.addEventListener("change", function () {
            selectBranch(refs.branchSelect.value);
            setOverviewVisible(false, false);
            state.selectedKey = null;
            saveState();
            closeDrawer();
            render();
            focusActiveBranch();
        });
        refs.branchMenuButton.addEventListener("click", function () {
            var open = refs.branchMenu.hidden;
            if (open) sizeBranchMenu();
            refs.branchMenu.hidden = !open;
            refs.branchMenuButton.setAttribute("aria-expanded", String(open));
        });
        refs.branchMenu.addEventListener("click", function (event) {
            var button = event.target.closest("[data-branch-choice]");
            if (!button) {
                return;
            }
            selectBranch(button.getAttribute("data-branch-choice"));
            setOverviewVisible(false, false);
            state.selectedKey = null;
            refs.branchMenu.hidden = true;
            refs.branchMenuButton.setAttribute("aria-expanded", "false");
            saveState();
            closeDrawer();
            render();
            focusActiveBranch();
        });
        document.addEventListener("click", function (event) {
            if (refs.branchMenu.hidden || event.target.closest(".branch-picker")) {
                return;
            }
            refs.branchMenu.hidden = true;
            refs.branchMenuButton.setAttribute("aria-expanded", "false");
        });
        if (refs.branchOverview) {
            refs.branchOverview.addEventListener("click", function (event) {
                var button = event.target.closest("[data-branch-card]");
                if (!button) {
                    return;
                }
                selectBranch(button.getAttribute("data-branch-card"));
                trackPlannerNavigation("overview_select_branch");
                setOverviewVisible(false, false);
                state.selectedKey = null;
                saveState();
                closeDrawer();
                render();
                focusActiveBranch();
            });
        }
        refs.branchSummary.addEventListener("click", handlePlannerClick);
        refs.branchSummary.addEventListener("change", function (event) {
            var control = event.target.closest("[data-auto-parents]");
            if (control) {
                setAutoParents(control.checked, control);
                return;
            }
            handlePlannerChange(event);
        });
        refs.plannerView.addEventListener("click", handlePlannerClick);
        refs.plannerView.addEventListener("change", handlePlannerChange);
        refs.drawer.addEventListener("click", function (event) {
            if (event.target.closest("[data-close-drawer]")) {
                closeDrawer();
            }
        });
        refs.drawerContent.addEventListener("click", handlePlannerClick);
        refs.drawerContent.addEventListener("change", handlePlannerChange);
        if (refs.mobileSheet) {
            refs.mobileSheet.addEventListener("click", function (event) {
                if (event.target.closest("[data-close-sheet]")) {
                    closeMobileSheet();
                }
            });
            refs.mobileSheetContent.addEventListener("click", handlePlannerClick);
            refs.mobileSheetContent.addEventListener("change", handlePlannerChange);
        }
        document.addEventListener("keydown", handlePlannerModalKeydown);
        var layoutWidth = window.innerWidth;
        window.addEventListener("resize", function () {
            if (!refs.branchMenu.hidden) sizeBranchMenu();
            if (window.innerWidth === layoutWidth) return;
            layoutWidth = window.innerWidth;
            positionOverviewPromo();
            if (state.mobileSheet && !(state.mobileSheet === "actions" ? isTabletScreen() : isSmallScreen())) closeMobileSheet();
            renderBranchWorkspace();
        });
    }

    function trackPlannerUse(action, sourceControl) {
        var eventData = {
            planner_id: "research-planner",
            action: action,
            entry_mode: entryMode,
            branch_id: state.activeBranchId
        };
        if (sourceControl) eventData.source_control = sourceControl;
        sendPlannerAnalytics(eventData);
    }

    function trackMeaningfulUse(sourceControl) {
        if (meaningfulUseTracked || !hasPlannerProgress()) return;
        meaningfulUseTracked = true;
        trackPlannerUse("meaningful_use", sourceControl);
        document.dispatchEvent(new Event("lastz:support-result"));
    }

    function trackPlannerNavigation(action) {
        sendPlannerAnalytics({planner_id: "research-planner", action: action, entry_mode: entryMode, branch_id: state.activeBranchId}, "planner_navigation");
    }

    function trackSaveProblem(action) {
        if (reportedSaveProblems.has(action)) return;
        reportedSaveProblems.add(action);
        function send() {
            sendPlannerAnalytics({planner_id: "research-planner", action: action, entry_mode: entryMode, branch_id: state.activeBranchId}, "planner_save_problem");
        }
        // The deferred analytics script runs after the planner, before DOMContentLoaded.
        if (window.analytics && typeof window.analytics.trackEvent === "function") send();
        else if (window.addEventListener) window.addEventListener("DOMContentLoaded", send, {once: true});
    }

    function sendPlannerAnalytics(eventData, eventName) {
        eventName = eventName || PLANNER_EVENT_NAME;
        if (window.analytics && typeof window.analytics.trackEvent === "function") {
            window.analytics.trackEvent(eventName, eventData);
            recordPlannerAnalyticsDebug("analytics", eventData, eventName);
            return;
        }
    }

    function recordPlannerAnalyticsDebug(transport, eventData, eventName) {
        if (!isPlannerAnalyticsDebug()) {
            return;
        }
        window.__plannerAnalyticsEvents = window.__plannerAnalyticsEvents || [];
        window.__plannerAnalyticsEvents.push({
            event: eventName,
            transport: transport,
            params: Object.assign({}, eventData)
        });
    }

    function setAutoParents(enabled, control) {
        if (undoPlan) delete undoPlan.checkedLevel;
        state.autoParents = !!enabled;
        saveState();
        render(control);
    }

    function loadState() {
        var saved = loadedPlan = readJsonStorage(STORAGE_KEY);
        if (typeof saved === "string") return false;
        if (saved && saved.v === 3) {
            applySavedState(saved);
            return hasPlannerProgress();
        }

        var legacy = readJsonStorage(LEGACY_STORAGE_KEY);
        if (legacy && legacy.v === 2) {
            state.activeBranchId = branchById.has(legacy.activeBranchId) ? legacy.activeBranchId : state.activeBranchId;
            state.levels = cleanLevelMap(legacy.levels);
            state.goals = cleanLevelMap(legacy.targets);
            rebuildTargets();
            state.autoParents = legacy.autoParents !== false;
            return hasPlannerProgress();
        }

        legacy = readJsonStorage(LEGACY_NODE_STORAGE_KEY);
        if (legacy) {
            state.activeBranchId = branchById.has(legacy.activeBranchId) ? legacy.activeBranchId : state.activeBranchId;
            migrateLegacyMap(legacy.completed, "levels");
            migrateLegacyMap(legacy.planned, "goals");
            rebuildTargets();
        }
        return hasPlannerProgress();
    }

    function applySavedState(saved) {
        state.activeBranchId = branchById.has(saved.activeBranchId) ? saved.activeBranchId : state.activeBranchId;
        state.view = saved.view === "table" ? "table" : "tree";
        state.autoParents = saved.autoParents !== false;
        state.statsOpen = false;
        state.levels = cleanLevelMap(saved.levels);
        readGoals(saved);
    }

    function readGoals(saved) {
        state.previousTargets = cleanLevelMap(saved.previousTargets);
        state.goals = cleanLevelMap(saved.goals || saved.targets);
        if (!saved.goals) {
            // v3 saves and v2 links may predate the one-goal UI. Only collapse
            // an exact legacy path. Even that can match hand-picked levels, so
            // keep the removed requests in the same atomic record for recovery.
            branches.forEach(function (branch) {
                var keys = Object.keys(state.goals).filter(function (key) {
                    return nodeByKey.get(key).branch === branch && state.goals[key] > getLevel(key);
                });
                if (keys.length < 2) return;
                // Match every saved request, including missing parents already
                // completed in the game. A subset match could erase a manual goal.
                var roots = keys.filter(function (root) {
                    function matches(version) {
                        var path = {};
                        walkRequiredAncestors(branch, nodeByKey.get(root).node, state.goals[root], function (parent, level) {
                            var key = nodeKey(branch.id, parent.id);
                            if (level > getLevel(key)) path[key] = level;
                        }, version);
                        var parents = Object.keys(path);
                        return parents.length === keys.length - 1 && parents.every(function (key) {
                            return path[key] === state.goals[key];
                        });
                    }
                    return matches("november") || (preNovemberParents[branch.id] && matches("preNovember"));
                });
                if (roots.length !== 1) return;
                keys.forEach(function (key) {
                    if (key !== roots[0]) delete state.goals[key];
                });
            });
        }
        rebuildTargets();
        if (!saved.goals) {
            var original = cleanLevelMap(saved.targets);
            Object.keys(original).forEach(function (key) {
                if (original[key] > getLevel(key) && original[key] > getTarget(key)) {
                    state.previousTargets[key] = original[key];
                }
            });
        }
    }

    function snapshotPlan() {
        return {
            v: 3, activeBranchId: state.activeBranchId, view: state.view,
            viewport: isSmallScreen() ? "mobile" : "desktop",
            autoParents: state.autoParents, statsOpen: state.statsOpen,
            levels: Object.assign({}, state.levels), goals: Object.assign({}, state.goals),
            previousTargets: Object.assign({}, state.previousTargets),
            targets: Object.assign({}, state.targets)
        };
    }

    function rememberChange() {
        undoPlan = snapshotPlan();
        beforeComplete.clear();
    }

    function undoChange() {
        if (!undoPlan) return false;
        state.levels = undoPlan.levels;
        readGoals(undoPlan);
        undoPlan = null;
        beforeComplete.clear();
        return true;
    }

    function readPreview() {
        try {
            var draft = JSON.parse(sessionStorage.getItem(previewKey));
            return draft && draft.plan && draft.plan.v === 3 ? draft : null;
        } catch (error) { return null; }
    }

    function finishPreview() {
        if (preview) {
            try { sessionStorage.removeItem(previewKey); } catch (error) { /* Tab storage unavailable. */ }
        } else {
            try { localStorage.removeItem(BACKUP_STORAGE_KEY); } catch (error) { /* Keep the fallback. */ }
        }
        sharedBackup = null;
        preview = false;
        conflict = saveFailed = false;
        undoPlan = null;
        beforeComplete.clear();
        renderShareStatus();
    }

    function restoreSharedBackup() {
        if (!sharedBackup) return;
        if (preview) {
            var personal;
            try { personal = readStoredPlan(); } catch (error) { /* Keep the tab copy. */ }
            var restored = personal && personal.v === 3;
            if (restored || typeof personal === "string") loadedPlan = personal;
            applySavedState(restored ? personal : sharedBackup);
            finishPreview();
            // A legacy personal plan can legitimately have no v3 record yet.
            var legacy = personal === null && loadedPlan === null;
            if (!restored && !legacy) {
                // A missing record is not consent to recreate it on the next edit.
                conflict = personal === null;
                saveFailed = true;
                renderShareStatus();
            }
        } else {
            // Recover an outstanding backup from the former import flow.
            applySavedState(sharedBackup);
            saveState(function (ok) { if (ok) finishPreview(); }, "replace");
        }
        syncBranchUrl();
        render();
        focusActiveBranch();
    }

    function validShareRows(rows, wholeNodes) {
        if (!Array.isArray(rows) || rows.length > nodeByKey.size) return false;
        var seen = new Set();
        return rows.every(function (row) {
            if (wholeNodes ? typeof row !== "string" :
                (!Array.isArray(row) || row.length !== 3 || typeof row[0] !== "string" || typeof row[1] !== "string")) return false;
            var key = wholeNodes ? row : nodeKey(row[0], row[1]);
            var item = nodeByKey.get(key);
            if (!item || seen.has(key)) return false;
            seen.add(key);
            return wholeNodes || (Number.isInteger(row[2]) && row[2] > 0 && row[2] <= item.node.maxLevel);
        });
    }

    function selectBranch(id) {
        state.activeBranchId = id;
        syncBranchUrl();
    }

    function syncBranchUrl(consumeShare) {
        var url = new URL(window.location.href);
        if (consumeShare) {
            url.searchParams.delete("p");
            if (url.hash.startsWith("#ust=")) url.hash = "";
        }
        if (url.searchParams.has("branch")) url.searchParams.set("branch", state.activeBranchId);
        if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url.href);
    }

    function importT10Levels() {
        var url = new URL(window.location.href);
        if (!url.hash.startsWith("#ust=")) return;
        var payload = url.hash.slice(5);
        var id = "unit-special-training";
        var branch = branchById.get(id);
        var levels = {};
        try {
            url.hash = "";
            window.history.replaceState(window.history.state, "", url.href);
            if (url.searchParams.has("p") || url.searchParams.get("branch") !== id) return;
            var rows = JSON.parse(decodeURIComponent(payload));
            if (!Array.isArray(rows) || !rows.length || rows.length > branch.nodes.length) throw Error();
            rows.forEach(function (row) {
                if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== "string") throw Error();
                var key = nodeKey(id, row[0]);
                var item = nodeByKey.get(key);
                if (!item || levels[key] || !Number.isInteger(row[1]) || row[1] < 1 || row[1] > item.node.maxLevel) throw Error();
                levels[key] = row[1];
            });
        } catch (error) {
            setStatus(plannerText("t10LoadFailed"));
            return;
        }

        var keys = branch.nodes.map(function (node) { return nodeKey(id, node.id); });
        if (keys.every(function (key) { return getLevel(key) === (levels[key] || 0); })) return;
        if (keys.some(function (key) { return getLevel(key) || getTarget(key) || state.previousTargets[key]; })
            && !window.confirm(plannerText("replaceT10"))) return;
        rememberChange();
        keys.forEach(function (key) { delete state.levels[key]; });
        Object.assign(state.levels, levels);
        rebuildTargets();
        saveState();
    }

    function importShareState() {
        var params = new URLSearchParams(window.location.search);
        var payload = params.get("p");
        if (!payload) {
            return false;
        }
        try {
            var decoded = JSON.parse(base64UrlDecode(payload));
            var compact = decoded.v === 3;
            if (compact) {
                // Expand into the same validated row format as v2, keeping goals explicit.
                decoded.l = unpackLevels(decoded.l);
                decoded.t = unpackLevels(decoded.t);
                decoded.v = 2;
            }
            if (!branchById.has(decoded.b) ||
                (decoded.view !== undefined && decoded.view !== "tree" && decoded.view !== "table") ||
                (decoded.a !== undefined && decoded.a !== 0 && decoded.a !== 1) ||
                !(decoded.v === 2 ?
                validShareRows(decoded.l, false) && validShareRows(decoded.t, false) :
                decoded.v === 1 && validShareRows(decoded.c, true) && validShareRows(decoded.p, true))) {
                setStatus(plannerText("sharedLoadFailed"));
                return false;
            }
            // Keep personal progress in localStorage. Only the editable preview
            // lives in the current tab, even after a second import or reload.
            if (hasPlannerProgress() || sharedBackup) {
                if (sharedBackup && !preview) {
                    setStatus(plannerText("sharedLoadFailed"));
                    return false;
                }
                sharedBackup = sharedBackup || loadedPlan || snapshotPlan();
                preview = true;
            }
            if (decoded.v === 2) {
                state.activeBranchId = branchById.has(decoded.b) ? decoded.b : state.activeBranchId;
                state.view = decoded.view === "table" ? "table" : "tree";
                state.autoParents = decoded.a !== 0;
                state.statsOpen = false;
                state.levels = arrayToLevelMap(decoded.l);
                readGoals(compact ? {goals: arrayToLevelMap(decoded.t)} : {targets: arrayToLevelMap(decoded.t)});

            } else if (decoded.v === 1) {
                state.activeBranchId = branchById.has(decoded.b) ? decoded.b : state.activeBranchId;
                state.levels = {};
                clearAllTargets();
                migrateLegacyMap(arrayToBooleanMap(decoded.c), "levels");
                migrateLegacyMap(arrayToBooleanMap(decoded.p), "goals");
                rebuildTargets();

            }
            undoPlan = null;
            beforeComplete.clear();
            saveState();
            syncBranchUrl(true);
            renderShareStatus();
            return true;
        } catch (error) {
            setStatus(plannerText("sharedLoadFailed"));
        }
        return false;
    }

    function syncSavedPlan(force) {
        if (pendingWrites.size || (force !== true && (saveFailed || sharedBackup))) return;
        var incoming;
        try { incoming = readStoredPlan(); } catch (error) { return; }
        // Only an explicit reload can discard this tab's copy after another
        // tab cleared site data. A failed storage read never means "empty".
        if (force !== true && (!incoming || incoming.v !== 3 || JSON.stringify(incoming) === JSON.stringify(loadedPlan))) return;
        var branch = state.activeBranchId, view = state.view;
        updateUndo(incoming, force === true ? null : changedBranches(loadedPlan, incoming));
        loadedPlan = incoming;
        applySavedState(incoming && incoming.v === 3 ? incoming : {goals: {}, autoParents: state.autoParents});
        state.activeBranchId = branch;
        state.view = view;
        if (force === true && sharedBackup) finishPreview();
        conflict = saveFailed = false;
        renderShareStatus();
        render();
    }

    function changedBranches(before, after) {
        var changed = new Set();
        progressFields.forEach(function (field) {
            var old = before && before[field] || {};
            var next = after[field] || {};
            Object.keys(Object.assign({}, old, next)).forEach(function (key) {
                if (old[key] !== next[key]) changed.add(key.split(":")[0]);
            });
        });
        return changed;
    }

    function copyBranches(source, destination, changed) {
        if (!changed.size) return;
        progressFields.forEach(function (field) {
            var incoming = cleanLevelMap(source[field]);
            nodeByKey.forEach(function (item, key) {
                if (!changed.has(item.branch.id)) return;
                if (incoming[key]) destination[field][key] = incoming[key];
                else delete destination[field][key];
            });
        });
    }

    function overlaps(a, b) {
        return Array.from(a).some(function (branch) { return b.has(branch); });
    }

    function updateUndo(incoming, remote) {
        if (!undoPlan) return;
        if (!remote || !incoming.goals || (loadedPlan && !loadedPlan.goals) ||
            overlaps(remote, changedBranches(undoPlan, state))) {
            undoPlan = null;
            beforeComplete.clear();
            return;
        }
        // Undo restores a whole snapshot. Carry unrelated edits into it too.
        copyBranches(incoming, undoPlan, remote);
    }

    // Independent branch edits commute. For the same branch keep both copies
    // and offer a choice, including when a reset races a second edit.
    function mergeOtherBranches(current, plan) {
        var remote = current && current.v === 3 ? changedBranches(loadedPlan, current) : null;
        if (!remote || !current.goals || (loadedPlan && !loadedPlan.goals) ||
            overlaps(remote, changedBranches(loadedPlan, plan))) {
            return false;
        }
        updateUndo(current, remote);
        copyBranches(current, state, remote);
        if (loadedPlan && plan.autoParents === loadedPlan.autoParents) state.autoParents = current.autoParents;
        rebuildTargets();
        return true;
    }

    function saveState(afterSave, intent) {
        var replace = intent === "replace";
        function write() {
            var ok = false;
            try {
                var plan = snapshotPlan();
                if (preview && !replace) {
                    sessionStorage.setItem(previewKey, JSON.stringify({original: sharedBackup, base: loadedPlan, plan: plan}));
                    ok = true;
                } else {
                    var current = readStoredPlan();
                    conflict = JSON.stringify(current) !== JSON.stringify(loadedPlan);
                    if (conflict && !intent && mergeOtherBranches(current, plan)) {
                        conflict = false;
                        plan = snapshotPlan();
                        render();
                    }
                    if (!conflict && (typeof current !== "string" || intent === "repair")) {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
                        loadedPlan = plan;
                        ok = true;
                    }
                }
            } catch (error) { /* Always leave an unsaved plan available to copy. */ }
            saveFailed = !ok;
            renderShareStatus();
            if (afterSave) afterSave(ok);
            return ok;
        }
        // Serialize the read/compare/write across tabs. A conflict keeps both
        // versions available instead of overwriting a newer plan or a reset.
        if ((!preview || replace) && typeof navigator !== "undefined" && navigator.locks) {
            var run = function () {
                if (pendingWrites.delete(run)) write();
            };
            pendingWrites.add(run);
            navigator.locks.request(STORAGE_KEY, run).catch(function () {
                if (!pendingWrites.delete(run)) return;
                saveFailed = true;
                renderShareStatus();
            });
            return;
        }
        return write();
    }

    function render(control) {
        var focus = plannerFocus(control || document.activeElement);
        renderBranchSelect();
        renderBranchOverview();
        renderBranchWorkspace();
        renderDrawer();
        renderMobileSheet();
        restorePlannerFocus(focus);
    }

    function plannerFocus(control) {
        if (!control || !control.getAttribute || !control.closest) return null;
        var scope = control.closest("[data-drawer-content], [data-mobile-sheet-content], [data-branch-summary], [data-planner-view]");
        if (!scope) return null;
        // A pending save can rerender the cleared tree when it merges another branch.
        if (scope === refs.branchSummary && control.tagName === "H2") return {heading: true};
        var attributes = ["data-action", "data-key", "data-level", "data-level-select", "data-auto-parents", "data-toggle-stats", "data-view"];
        var values = attributes.map(function (name) { return control.getAttribute(name); });
        if (values.every(function (value) { return value === null; })) return null;
        // A tree flag or view toggle changes its action while retaining its role.
        var corner = control.classList.contains("node-corner--left");
        return {scope: scope, attributes: attributes, values: values, corner: corner, control: control};
    }

    function restorePlannerFocus(focus) {
        if (!focus) return;
        if (focus.heading) return focusActiveBranch({preventScroll: true});
        if (focus.control.isConnected) return;
        var replacement = Array.from(focus.scope.querySelectorAll("button, select, input")).find(function (control) {
            return focus.attributes.every(function (name, index) {
                if (focus.corner && name === "data-action") return control.classList.contains("node-corner--left");
                if (name === "data-view" && focus.values[index] !== null) return control.hasAttribute(name);
                return control.getAttribute(name) === focus.values[index];
            });
        });
        if (replacement && replacement.disabled) {
            replacement = focus.scope.querySelector('.drawer-stepper button:not(:disabled)');
        }
        if (replacement) replacement.focus({preventScroll: true});
        else focusActiveBranch();
    }

    function sizeBranchMenu() {
        var nav = document.querySelector(".mobile-bottom-nav");
        var space = window.innerHeight - refs.branchMenuButton.getBoundingClientRect().bottom - (nav ? nav.offsetHeight : 0);
        refs.branchMenu.style.maxHeight = Math.max(120, space - 18) + "px";
    }

    function renderBranchSelect() {
        refs.branchSelect.innerHTML = [true, false].map(function (badges) {
            return '<optgroup label="' + escapeAttr(plannerText(badges ? "badgeResearch" : "noBadgeResearch")) + '">' + displayBranches.filter(function (branch) {
                return Boolean(branch.totalBadges) === badges;
            }).map(function (branch) {
                return '<option value="' + escapeAttr(branch.id) + '"' + (branch.id === state.activeBranchId ? " selected" : "") + ">" + escapeHtml(branch.name) + "</option>";
            }).join("") + '</optgroup>';
        }).join("");
        refs.branchSelect.value = state.activeBranchId;
        var activeBranch = branchById.get(state.activeBranchId);
        refs.branchMenuButton.textContent = activeBranch ? activeBranch.name : plannerText("selectBranch");
        refs.branchMenu.innerHTML = displayBranches.map(function (branch, index) {
            return [
                index === 0 || Boolean(branch.totalBadges) !== Boolean(displayBranches[index - 1].totalBadges) ? '<div class="branch-group-label">' + escapeHtml(plannerText(branch.totalBadges ? "badgeResearch" : "noBadgeResearch")) + '</div>' : "",
                '<button type="button" class="branch-picker-option',
                branch.id === state.activeBranchId ? " is-active" : "",
                '" data-branch-choice="', escapeAttr(branch.id), '">',
                '<span>', escapeHtml(branch.name), "</span>",
                branch.id === state.activeBranchId ? '<strong aria-hidden="true">✓</strong>' : "",
                "</button>"
            ].join("");
        }).join("");
    }

    function setOverviewVisible(visible, moveFocus) {
        var workspaceWasHidden = refs.branchLayout.hidden;
        refs.branchMenu.hidden = true;
        refs.branchMenuButton.setAttribute("aria-expanded", "false");
        closeDrawer();
        closeMobileSheet();
        refs.overviewPanel.hidden = !visible;
        refs.branchLayout.hidden = visible;
        positionOverviewPromo();
        refs.overviewButton.setAttribute("aria-expanded", String(visible));
        if (!visible && workspaceWasHidden) renderBranchWorkspace();
        if (moveFocus === false) return;
        if (visible) {
            renderBranchOverview();
            document.getElementById("branch-overview-title").focus();
        } else {
            focusActiveBranch();
        }
    }

    function focusActiveBranch(options) {
        var heading = refs.branchSummary.querySelector("h2");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus(options);
            if (options && options.preventScroll) return;
            if (refs.branchSummary.scrollIntoView) refs.branchSummary.scrollIntoView({block: "nearest"});
        }
    }

    function positionOverviewPromo() {
        if (!refs.promo || !refs.promoHome) return;
        var focused = document.activeElement;
        var restoreFocus = focused && refs.promo.contains(focused);
        refs.promoHome.before(refs.promo);
        if (!refs.overviewPanel.hidden) {
            // Measure the uninterrupted grid so widening from one column can fill row 1.
            var cards = refs.branchOverview.querySelectorAll("[data-branch-card]");
            var firstTop = cards.length ? cards[0].offsetTop : 0;
            var nextRow = null;
            for (var i = 1; i < cards.length; i++) {
                if (cards[i].offsetTop > firstTop) {
                    nextRow = cards[i];
                    break;
                }
            }
            if (nextRow) nextRow.before(refs.promo);
            else refs.branchOverview.appendChild(refs.promo);
        }
        if (restoreFocus) focused.focus({preventScroll: true});
    }

    function renderBranchOverview() {
        if (!refs.branchOverview) return;
        // Keep the existing node and its experiment listeners across grid rebuilds.
        if (refs.promo && refs.promoHome) refs.promoHome.before(refs.promo);
        refs.branchOverview.innerHTML = speedPrompt() +
            '<span class="branch-progress-note">' + escapeHtml(plannerText("unlockCheck")) + '</span>' +
            displayBranches.map(function (branch, index) {
            var summary = calculateTotals([branch]);
            return [
                index === 0 || Boolean(branch.totalBadges) !== Boolean(displayBranches[index - 1].totalBadges) ? '<h3 class="branch-group-label">' + escapeHtml(plannerText(branch.totalBadges ? "badgeResearch" : "noBadgeResearch")) + '</h3>' : "",
                '<button type="button" class="branch-card',
                branch.id === state.activeBranchId ? " is-active" : "",
                '" data-branch-card="', escapeAttr(branch.id), '">',
                '<strong>', escapeHtml(branch.name), "</strong>",
                branch.totalBadges ? '<span class="branch-card-costs">' : '',
                branch.totalBadges ? '<span class="branch-card-total"><span>' + escapeHtml(plannerText("fullBranchCost")) + '</span>' + badgeAmount(branch.totalBadges) + '</span>' : '',
                branch.totalBadges ? '<span class="branch-card-total branch-card-remaining"><span>' + escapeHtml(plannerText("finishBranchCost")) + '</span>' + badgeAmount(summary.remainingBadges) + '</span></span>' : '',
                resourceAmounts(summary.remainingResources, false, true, false, Boolean(branch.totalBadges)),
                '<span class="branch-card-progress-pair">',
                overviewProgress("levelsCompleted", summary.completedLevels, summary.totalLevels, true),
                branch.totalBadges ? overviewProgress("badgesSpent", summary.completedBadges, branch.totalBadges, false) : "",
                "</span>",
                branch.unlockRequirements.length ? '<span class="branch-card-kicker">' + escapeHtml(plannerText("unlockRequirement", { requirements: branch.unlockRequirements.map(localizeUnlock).join(" + ") })) + '</span>' : "",
                "</button>"
            ].join("");
        }).join("");
        positionOverviewPromo();
    }

    function completedRatio(done, total) {
        return total > 0 ? Math.max(0, Math.min(1, done / total)) : null;
    }

    function formatCompletedPercent(ratio) {
        if (ratio === null) return "—";
        // Truncate the display, so an incomplete measure never rounds up to 100%.
        var displayed = ratio === 1 ? 1 : Math.floor(ratio * 1000) / 1000;
        return displayed.toLocaleString(plannerLocale.numberLocale, { style: "percent", maximumFractionDigits: 1 });
    }

    function overviewProgress(labelKey, done, total, showLevels) {
        var ratio = completedRatio(done, total);
        return '<span class="branch-progress-metric' + (showLevels ? ' branch-progress-levels' : '') + '"><span class="branch-progress-label"><span>' +
            escapeHtml(plannerText(labelKey)) + '</span><span>' +
            (showLevels ? formatNumber(done) + '/' + formatNumber(total) + ' · ' : '') + formatCompletedPercent(ratio) +
            '</span></span><span class="branch-progress-track" aria-hidden="true"><span style="width:' + (ratio === null ? 0 : ratio * 100) + '%"></span></span></span>';
    }

    function renderBranchWorkspace() {
        if (refs.branchLayout.hidden) return;
        var branch = branchById.get(state.activeBranchId);
        if (!branch) {
            refs.branchSummary.innerHTML = "";
            refs.plannerView.innerHTML = "";
            refs.workspace.classList.add("is-rendered");
            return;
        }

        var summary = calculateTotals([branch]);
        var levelsRatio = completedRatio(summary.completedLevels, summary.totalLevels);
        var badgeRatio = completedRatio(summary.completedBadges, branch.totalBadges);
        var pct = (badgeRatio === null ? levelsRatio : badgeRatio) * 100;
        var progress = summary.completedLevels ?
            plannerText("levelsCompleted") + " " + summary.completedLevels + "/" + summary.totalLevels + " · " + formatCompletedPercent(levelsRatio) +
            (branch.totalBadges ? " · " + plannerText("badgesSpent") + " " + formatCompletedPercent(badgeRatio) : "") :
            plannerText("branchSummary", { nodes: branch.nodes.length, levels: summary.totalLevels });
        var targetActive = summary.targetLevels > 0;
        var multipleGoals = branch.nodes.filter(function (node) { return state.goals[nodeKey(branch.id, node.id)]; }).length > 1;
        var viewButtonTarget = !isSmallScreen() && state.view === "table" ? "tree" : "table";
        var viewButtonLabel = plannerText(viewButtonTarget === "tree" ? "map" : "table");
        var viewButtonIcon = viewButtonTarget === "tree" ? "↔" : "☰";
        var statsClass = state.statsOpen && !isSmallScreen() ? " is-active" : "";
        var clearLabel = plannerText("clearTree");
        var mobileControls = [
            '<div class="branch-summary-controls" aria-label="' + escapeAttr(plannerText("branchControls")) + '">',
            '<button type="button" class="planner-tab planner-tool-button" data-view="', viewButtonTarget, '"><span class="tool-icon" aria-hidden="true">', viewButtonIcon, '</span><span>', viewButtonLabel, '</span></button>',
            '<label class="planner-toggle planner-toggle--toolbar" title="' + escapeAttr(plannerText("autoPrereqs")) + '"><input type="checkbox" aria-label="' + escapeAttr(plannerText("autoPrereqs")) + '" data-auto-parents', state.autoParents ? " checked" : "", '><span>' + escapeHtml(plannerText("prereqs")) + '</span></label>',
            '<button type="button" class="icon-button planner-tool-button', statsClass, '" data-toggle-stats aria-expanded="', state.statsOpen && !isSmallScreen() ? "true" : "false", '"><span class="tool-icon" aria-hidden="true">▥</span><span>' + escapeHtml(plannerText("stats")) + '</span></button>',
            '<button type="button" class="icon-button planner-tool-button" data-action="clear-tree" aria-label="', escapeAttr(clearLabel + " " + branch.name), '"', summary.completedLevels || targetActive ? "" : " disabled", '>',
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>',
            '<span>', escapeHtml(clearLabel), '</span></button>',
            "</div>"
        ].join("");
        refs.branchSummary.innerHTML = [
            '<div class="branch-summary-head">',
            '<div class="branch-summary-title">',
            "<h2>", escapeHtml(branch.name), "</h2>",
            "</div>",
            '<div class="branch-summary-metrics">',
            (summary.completedResources.badgeCost || summary.completedResources.electricityCost || summary.completedResources.zentCost) ? '<span class="branch-summary-metric branch-summary-spent"><span>' + escapeHtml(plannerText("spent")) + '</span><strong>' + resourceAmounts(summary.completedResources, branch.totalBadges > 0, true, false, false, true) + '</strong></span>' : "",
            '<span class="branch-summary-metric"><span>' + escapeHtml(plannerText("finishBranchCost")) + '</span><strong>', resourceAmounts(summary.remainingResources, branch.totalBadges > 0, true, true), '</strong></span>',
            targetActive ? '<span class="branch-summary-metric branch-summary-goal"><span>' + escapeHtml(plannerText(multipleGoals ? "allTargets" : "target")) + '</span><strong>' + resourceAmounts(summary.plannedResources, branch.totalBadges > 0, true) + '</strong><button type="button" class="summary-clear-target" data-action="clear-branch-targets" data-branch-id="' + escapeAttr(branch.id) + '" aria-label="' + escapeAttr(plannerText("clearGoal")) + '">x</button></span>' : "",
            "</div>",
            mobileControls,
            "</div>",
            '<div class="summary-progress"><span style="width:', pct, '%"></span></div>',
            '<p class="branch-summary-meta">',
            escapeHtml(progress),
            branch.unlockRequirements.length ? " · " + escapeHtml(plannerText("unlockRequirement", { requirements: branch.unlockRequirements.map(localizeUnlock).join(" + ") })) : "",
            branch.id === "unit-special-training" ? " · " + escapeHtml(plannerText("t10Unlock")) : "",
            !state.autoParents ? " · " + escapeHtml(plannerText("manualPrereqs")) : "",
            "</p>"
        ].join("");

        renderWarnings(branch);
        renderStats(branch);
        if (!isSmallScreen() && state.view === "table") {
            var table = refs.plannerView.querySelector(".planner-table-wrap");
            var left = table && table.scrollLeft;
            renderTable(branch);
            if (left) refs.plannerView.querySelector(".planner-table-wrap").scrollLeft = left;
        } else {
            renderTree(branch);
        }
        refs.workspace.classList.add("is-rendered");
    }

    function renderWarnings(branch) {
        var warnings = dependencyWarnings(branch);
        if (warnings.messages.length === 0) {
            refs.warningPanel.hidden = true;
            refs.warningPanel.innerHTML = "";
            return;
        }
        refs.warningPanel.hidden = false;
        refs.warningPanel.innerHTML = [
            "<h3>" + escapeHtml(plannerText("prerequisiteWarnings")) + "</h3>",
            "<ul>",
            warnings.messages.map(function (warning) {
                return "<li>" + escapeHtml(warning) + "</li>";
            }).join(""),
            "</ul>"
        ].join("");
    }

    function renderStats(branch) {
        var stats = aggregateStats(branch);
        if (isSmallScreen() || !state.statsOpen || stats.length === 0) {
            refs.statPanel.hidden = true;
            refs.statPanel.innerHTML = "";
            return;
        }
        refs.statPanel.hidden = false;
        refs.statPanel.innerHTML = renderStatsMarkup(stats);
    }

    function renderStatsMarkup(stats) {
        return [
            '<div class="stat-panel-head"><h3>' + escapeHtml(plannerText("branchStats")) + '</h3><span>' + escapeHtml(plannerText("statScale")) + '</span></div>',
            '<div class="stat-grid">',
            stats.map(function (stat) {
                var pct = stat.total ? Math.min(100, Math.round(stat.target / stat.total * 100)) : 0;
                return [
                    '<div class="stat-card' + (stat.key === "power" ? ' stat-card--power' : '') + '">',
                    '<span>', escapeHtml(statLabel(stat)), "</span>",
                    "<strong>", escapeHtml(formatStat(stat.earned, stat.format)), " / ", escapeHtml(formatStat(stat.target, stat.format)), " / ", escapeHtml(formatStat(stat.total, stat.format)), "</strong>",
                    '<small><span style="width:', pct, '%"></span></small>',
                    "</div>"
                ].join("");
            }).join(""),
            "</div>"
        ].join("");
    }

    function treeViewportWidth() {
        var style = window.getComputedStyle(refs.plannerView);
        return refs.plannerView.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    }

    function renderTree(branch) {
        var availableWidth = treeViewportWidth();
        if (refs.branchLayout.hidden || !(availableWidth > 0)) return;
        var scrollPosition = getTreeScrollPosition();
        var rowCounts = new Map();
        branch.nodes.forEach(function (node) {
            var y = node.position && Number(node.position.y) || 0;
            rowCounts.set(y, (rowCounts.get(y) || 0) + 1);
        });
        var compact = window.matchMedia("(max-width: 640px)").matches;
        var tablet = !compact && isTabletScreen();
        var spacing = {
            padding: compact ? 10 : tablet ? 24 : 42,
            minGap: compact ? 8 : tablet ? 28 : 24,
            rowSpace: compact ? 20 : 30
        };
        refs.plannerView.style.setProperty("--planner-tree-padding", spacing.padding + "px");
        refs.plannerView.style.setProperty("--planner-tree-gap", spacing.minGap + "px");
        refs.plannerView.style.setProperty("--planner-tree-available-width", availableWidth + "px");
        refs.plannerView.style.setProperty("--planner-tree-columns", Math.max.apply(Math, Array.from(rowCounts.values())));
        var warningKeys = dependencyWarnings(branch).keys;
        var previousStage = refs.plannerView.querySelector(".tree-stage");
        refs.plannerView.innerHTML = [
            '<div class="tree-scroll"><div class="tree-stage"><div class="tree-canvas-inner">',
            branch.nodes.map(function (node) {
                return renderTreeNode(branch, node, null, warningKeys.has(nodeKey(branch.id, node.id)));
            }).join(""),
            "</div></div></div>"
        ].join("");
        // Preserve the scroll range while the replacement nodes are measured.
        if (previousStage) refs.plannerView.querySelector(".tree-stage").style.height = previousStage.style.height;
        // CSS owns card sizing. Measure natural content before placing nodes and edges.
        var cards = Array.from(refs.plannerView.querySelectorAll(".tree-node"));
        var size = {
            nodeWidth: cards[0].getBoundingClientRect().width,
            nodeHeight: Math.max.apply(Math, cards.map(function (card) { return card.getBoundingClientRect().height; })),
            padding: spacing.padding,
            minGap: spacing.minGap,
            rowSpace: spacing.rowSpace
        };
        if (!(size.nodeWidth > 0 && size.nodeHeight > 0)) return;
        var layout = treeLayout(branch, size);
        refs.plannerView.querySelectorAll(".tree-stage, .tree-canvas-inner").forEach(function (element) {
            element.style.width = layout.width + "px";
            element.style.height = layout.height + "px";
        });
        cards.forEach(function (card, index) {
            var point = layout.points.get(branch.nodes[index].id);
            card.style.left = point.x + "px";
            card.style.top = point.y + "px";
            card.style.height = layout.nodeHeight + "px";
        });
        refs.plannerView.querySelector(".tree-canvas-inner").insertAdjacentHTML("afterbegin", renderEdges(branch, layout));
        restoreTreeScrollPosition(scrollPosition);
    }

    function renderEdges(branch, layout) {
        var nodeMap = branchMaps.get(branch.id);
        var paths = (branch.edges || []).map(function (edge) {
            var source = nodeMap.get(edge.source);
            var target = nodeMap.get(edge.target);
            if (!source || !target) {
                return "";
            }
            var a = layout.points.get(source.id);
            var b = layout.points.get(target.id);
            var startX = a.x + layout.nodeWidth / 2;
            var startY = a.y + layout.nodeHeight;
            var endX = b.x + layout.nodeWidth / 2;
            var endY = b.y;
            var midY = startY + (endY - startY) / 2;
            return [
                '<path d="M ', startX, " ", startY,
                " C ", startX, " ", midY, ", ", endX, " ", midY, ", ", endX, " ", endY,
                '" />'
            ].join("");
        }).join("");
        return '<svg class="tree-edges" width="' + layout.width + '" height="' + layout.height + '" aria-hidden="true">' + paths + "</svg>";
    }

    function renderTreeNode(branch, node, layout, hasWarning) {
        var key = nodeKey(branch.id, node.id);
        var point = layout ? layout.points.get(node.id) : { x: 0, y: 0 };
        var done = getLevel(key);
        var target = getTarget(key);
        var progress = node.maxLevel ? Math.round(done / node.maxLevel * 100) : 0;
        var goal = state.goals[key];
        var required = target > done && !goal;
        var remaining = branch.totalBadges ? node.totalBadges - costToLevel(node, done) : rangeCost(node, done, node.maxLevel, "zentCost");
        var flagLabel = plannerText(required ? "openRequired" : goal ? "clearNodeTarget" : "setNodeMaxTarget", { node: node.name, level: target });
        var classes = [
            "tree-node",
            branch.totalBadges ? "" : "tree-node--no-badges",
            done >= node.maxLevel ? "is-complete" : "",
            done > 0 && done < node.maxLevel ? "is-partial" : "",
            target > done ? "has-target" : "",
            hasWarning ? "has-warning" : ""
        ].filter(Boolean).join(" ");
        return [
            '<article class="', classes, '" style="left:', point.x, 'px;top:', point.y, 'px;">',
            '<button type="button" class="node-corner node-corner--left', required ? " is-required" : goal ? " is-selected" : "",
            '" data-action="', required ? "open-required" : goal ? "clear-target" : "plan-max", '" data-key="', escapeAttr(key),
            '" aria-label="', escapeAttr(flagLabel), '" title="', escapeAttr(flagLabel), '"',
            required ? "" : ' aria-pressed="' + Boolean(goal) + '"', done >= node.maxLevel ? " disabled" : "", '>', required ? "↳" : "⚑", '</button>',
            '<button type="button" class="node-corner node-corner--right', done >= node.maxLevel ? " is-selected" : "", '" data-action="', "toggle-complete", '" data-key="', escapeAttr(key), '" aria-label="', escapeAttr(plannerText(done >= node.maxLevel ? beforeComplete.has(key) ? "restoreLevel" : "clearNodeDone" : "completeNode", { node: node.name, level: beforeComplete.get(key) })), '" title="', escapeAttr(plannerText(done >= node.maxLevel ? beforeComplete.has(key) ? "restoreLevel" : "clearDone" : "markDone", {node: node.name, level: beforeComplete.get(key)})), '">✓</button>',
            '<button type="button" class="tree-node-open" data-action="open-node" data-key="', escapeAttr(key), '" aria-label="', escapeAttr(plannerText(branch.totalBadges ? "openNodeRemaining" : "openNodeDetails", { node: node.name, amount: formatNumber(remaining) })), '">',
            '<span class="node-hex">', escapeHtml(initials(node.name)), "</span>",
            '<span class="tree-node-title">', escapeHtml(node.name), "</span>",
            '<span class="tree-node-grid">',
            '<span class="node-level-stat"><small>' + escapeHtml(plannerText("level")) + '</small><strong>', done, "/", node.maxLevel, "</strong></span>",
            '<span class="node-remaining-stat"><small>' + escapeHtml(plannerText("remaining")) + '</small><strong>', (branch.totalBadges ? badgeAmount(remaining) : resourceAmount("zent", remaining, true)), "</strong></span>",
            "</span>",
            '<span class="node-progress"><span style="width:', progress, '%"></span></span>',
            "</button>",
            "</article>"
        ].join("");
    }

    function renderTable(branch) {
        if (isSmallScreen()) {
            renderMobileList(branch);
            return;
        }
        refs.plannerView.innerHTML = [
            '<div class="planner-table-wrap">',
            '<table class="planner-table">',
            researchSpeed === null ? "<caption>" + speedPrompt() + "</caption>" : "",
            "<thead><tr><th>" + escapeHtml(plannerText("node")) + "</th><th>" + escapeHtml(plannerText("done")) + "</th><th>" + escapeHtml(plannerText("target")) + "</th><th>" + escapeHtml(plannerText("spent")) + "</th><th>" + escapeHtml(plannerText("targetCost")) + "</th><th>" + escapeHtml(plannerText("remaining")) + "</th><th>" + escapeHtml(plannerText("prereqs")) + "</th><th>" + escapeHtml(plannerText("actions")) + "</th></tr></thead>",
            "<tbody>",
            branch.nodes.map(function (node) {
                var key = nodeKey(branch.id, node.id);
                var done = getLevel(key);
                var target = state.goals[key] || getTarget(key);


                var parents = nextLevelRequirements(branch, node, done) || "-";
                return [
                    '<tr class="', done >= node.maxLevel ? "is-complete" : "", target > done ? " has-target" : "", '">',
                    '<td><button type="button" class="table-node-name" data-action="open-node" data-key="', escapeAttr(key), '">', escapeHtml(node.name), "</button></td>",
                    '<td>', levelSelect("completed", key, done, node.maxLevel), "</td>",
                    '<td>', levelSelect("target", key, target, node.maxLevel), "</td>",
                    "<td>", resourceAmounts(nodeResources(node, 0, done), branch.totalBadges > 0, true, false, false, true), "</td>",
                    "<td>", resourceAmounts(nodeResources(node, done, target), branch.totalBadges > 0), "</td>",
                    "<td>", resourceAmounts(nodeResources(node, done, node.maxLevel), branch.totalBadges > 0), "</td>",
                    '<td class="table-requirements">', escapeHtml(parents), "</td>",
                    '<td><div class="row-actions">',
                    miniButton("complete-parents", key, plannerText("fillPrereqs"), null, !done),
                    miniButton("max", key, plannerText("max")),
                    miniButton("clear", key, plannerText("clear")),
                    "</div></td>",
                    "</tr>"
                ].join("");
            }).join(""),
            "</tbody>",
            "</table>",
            "</div>"
        ].join("");
    }

    function renderMobileList(branch) {
        refs.plannerView.innerHTML = renderMobileListMarkup(branch);
    }

    function renderMobileListMarkup(branch) {
        return [
            '<div class="node-list">', speedPrompt(),
            branch.nodes.map(function (node) {
                var key = nodeKey(branch.id, node.id);
                var done = getLevel(key);
                var target = state.goals[key] || getTarget(key);



                return [
                    '<article class="node-list-card', done >= node.maxLevel ? " is-complete" : "", target > done ? " has-target" : "", '">',
                    '<button type="button" class="node-list-title" data-action="open-node" data-key="', escapeAttr(key), '">',
                    '<span class="node-icon">', escapeHtml(initials(node.name)), "</span>",
                    '<span><strong>', escapeHtml(node.name), '</strong><small>', escapeHtml(plannerText("nodeLevel", { done: done, max: node.maxLevel })), target > done ? " → " + target : "", "</small></span>",
                    "</button>",
                    '<div class="node-list-controls">',
                    '<label>', escapeHtml(plannerText("done")), ' ', levelSelect("completed", key, done, node.maxLevel), "</label>",
                    '<label>', escapeHtml(plannerText("target")), ' ', levelSelect("target", key, target, node.maxLevel), "</label>",
                    "</div>",
                    '<div class="node-list-metrics">',
                    done ? '<span>' + escapeHtml(plannerText("spent")) + resourceAmounts(nodeResources(node, 0, done), branch.totalBadges > 0, true, false, false, true) + '</span>' : "",
                    target > done ? '<span>' + escapeHtml(plannerText("target")) + resourceAmounts(nodeResources(node, done, target), branch.totalBadges > 0) + '</span>' : "",
                    done < node.maxLevel ? '<span>' + escapeHtml(plannerText("remaining")) + resourceAmounts(nodeResources(node, done, node.maxLevel), branch.totalBadges > 0) + '</span>' : "",
                    "</div>",
                    '<div class="row-actions">',
                    miniButton("complete-parents", key, plannerText("fillPrereqs"), null, !done),
                    miniButton("max", key, plannerText("max")),
                    miniButton("clear", key, plannerText("clear")),
                    "</div>",
                    "</article>"
                ].join("");
            }).join(""),
            "</div>"
        ].join("");
    }

    function nextLevelRequirements(branch, node, done) {
        if (done >= node.maxLevel) return "";
        var requirements = node.labLevel ? [plannerText("labLevel", {level: node.labLevel})] : [];
        (node.parents || []).forEach(function (id) {
            var parent = branchMaps.get(branch.id).get(id);
            var level = requiredParentLevel(node, parent, done + 1);
            if (level) requirements.push(plannerText("requiredNode", {node: parent.name, level: level}));
        });
        return requirements.length ? plannerText("nextLevelNeeds", {
            level: done + 1, requirements: requirements.join(" · ")
        }) : "";
    }

    function renderDrawer() {
        if (!state.selectedKey || !nodeByKey.has(state.selectedKey)) {
            refs.drawer.hidden = true;
            refs.drawerContent.innerHTML = "";
            syncPlannerModalState();
            return;
        }
        var item = nodeByKey.get(state.selectedKey);
        var branch = item.branch;
        var node = item.node;
        var done = getLevel(state.selectedKey);
        var goal = state.goals[state.selectedKey];
        var target = goal || getTarget(state.selectedKey);
        var level = target || node.maxLevel;
        var path = {};
        if (level > done) {
            path[state.selectedKey] = level;
            targetAncestors(branch, node, level, path);
        }
        var cost = calculateTotals([branch], path).plannedResources;
        function nodeCost(to) {
            return '<span class="drawer-target-cost">' + escapeHtml(plannerText("targetLevelCost", { level: to })) +
                resourceAmounts(nodeResources(node, done, to), branch.totalBadges > 0) + "</span>";
        }
        var needs = nextLevelRequirements(branch, node, done);
        var pct = node.maxLevel ? Math.round(done / node.maxLevel * 100) : 0;
        refs.drawer.hidden = false;
        refs.drawerContent.innerHTML = [
            '<div class="drawer-head">',
            '<span class="drawer-icon drawer-icon--hex">', escapeHtml(initials(node.name)), "</span>",
            '<div class="drawer-title">',
            "<p>", escapeHtml(branch.name), "</p><h2 id=\"drawer-title\">", escapeHtml(node.name), "</h2>",
            '<span>', escapeHtml(plannerText("nodeLevel", { done: done, max: node.maxLevel })), target > done ? " · " + escapeHtml(plannerText(goal ? "nodeTarget" : "requiredLevel", { level: target })) : "", "</span>",
            "</div>",
            '<div class="drawer-remaining"><span>' + escapeHtml(plannerText("pathLevelCost", { level: level })) + '</span><strong>', resourceAmounts(cost, branch.totalBadges > 0, true, true), "</strong></div>",
            level > done && (level === node.maxLevel ? (target || node.parents.length) : Object.keys(path).length > 1) ? nodeCost(level) : "",
            level < node.maxLevel ? nodeCost(node.maxLevel) : "",
            "</div>",
            needs ? '<p class="drawer-requirements">' + escapeHtml(needs) + '</p>' : "",
            renderBonus(node, done, target),
            '<div class="drawer-progress"><span style="width:', pct, '%"></span></div>',
            '<div class="drawer-quick">',
            '<button type="button" class="drawer-trash" data-action="clear" data-key="', escapeAttr(state.selectedKey), '" aria-label="', escapeAttr(plannerText("clearNode", { node: node.name })), '">⌫</button>',
            '<div class="drawer-stepper" aria-label="' + escapeAttr(plannerText("completedControls")) + '">',
            miniButton("dec", state.selectedKey, "-", plannerText("decreaseLevel", {node: node.name}), done === 0),
            '<strong>', done, "</strong>",
            miniButton("inc", state.selectedKey, "+", plannerText("increaseLevel", {node: node.name}), done === node.maxLevel),
            "</div>",
            '<div class="drawer-target-control">',
            '<button type="button" class="mini-button" data-action="plan-max" data-key="', escapeAttr(state.selectedKey), '">' + escapeHtml(plannerText("targetMax")) + '</button>',
            "</div>",
            "</div>",
            renderLevelTable(node, state.selectedKey, done, target, branch.totalBadges > 0)
        ].join("");
        syncPlannerModalState();
    }

    function renderLevelTable(node, key, done, target, showBadges) {
        var showTime = researchSpeed !== null;
        var rows = node.badgeCost.map(function (cost, index) {
            var level = index + 1;
            var selected = level === state.goals[key];
            var required = level === target && target > done && !selected;
            var label = plannerText(selected ? "clearLevelTarget" : "setTargetLevel", { level: level });
            if (required) label = plannerText("requiredLevel", { level: level }) + " · " + label;
            var resources = resourceAmount("electricity", node.electricityCost[index]) + resourceAmount("zent", node.zentCost[index]);
            var time = showTime ? resourceAmount("time", researchSeconds(node.researchTime[index], researchSpeed)) : "";
            return [
                '<tr class="', level <= done ? "is-done" : "", level === target && target > done ? " is-target" : "", '">',
                '<td class="level-check"><label><input type="checkbox" aria-label="', escapeAttr(plannerText("level") + " " + level), '" data-action="toggle-level" data-key="', escapeAttr(key), '" data-level="', level, '" ', level <= done ? "checked" : "", "></label></td>",
                "<td>", level, "</td>",
                '<td class="level-bonus">', levelBonus(node, index), '</td>',
                showBadges ? '<td class="level-badges">' + badgeAmount(cost) + '</td>' : "",
                '<td class="level-resources">', resources, '</td>',
                showTime ? '<td class="level-time">' + time + '</td>' : "",
                '<td><button type="button" class="flag-button flag-button--icon', selected ? " is-selected" : required ? " is-required" : "",
                '" data-action="target-level" data-key="', escapeAttr(key), '" data-level="', level, '" aria-label="', escapeAttr(label),
                '" aria-pressed="', selected, '"', level <= done ? " disabled" : "", '>', required ? "↳" : "⚑", '</button></td>',
                '</tr><tr class="level-mobile-resources', level <= done ? ' is-done' : '', '"><td colspan="', showBadges ? 5 : 4, '"><span class="resource-line resource-line--secondary">', resources, time, '</span></td></tr>'
            ].join("");
        }).join("");
        function heading(kind, className) {
            return '<th class="' + className + '" aria-label="' + escapeAttr(plannerText(kind)) + '">' + resourceIcon(kind) + '</th>';
        }
        return [
            '<div class="level-table-wrap drawer-levels"><table class="level-table">',
            '<thead><tr><th></th><th>', escapeHtml(plannerText("levelTableShort")), '</th><th>', escapeHtml(plannerText("bonus")), '</th>',
            showBadges ? heading("badges", "level-badges") : "",
            '<th class="level-resources" aria-label="Electricity / Zent">', resourceIcon("electricity"), ' / ', resourceIcon("zent"), '</th>',
            showTime ? heading("time", "level-time") : "", '<th></th></tr></thead><tbody>', rows, '</tbody></table></div>'
        ].join("");
    }

    function openMobileSheet(type, control) {
        var wasOpen = isPlannerModalOpen();
        if (!wasOpen) {
            plannerModalReturnFocus = control || document.activeElement;
            plannerModalReturnSnapshot = plannerFocus(plannerModalReturnFocus);
        }
        state.mobileSheet = type;
        renderMobileSheet();
        if (!wasOpen) {
            focusPlannerModal(refs.mobileSheet);
        }
    }

    function closeMobileSheet() {
        state.mobileSheet = null;
        renderMobileSheet();
        restorePlannerModalFocus();
    }

    function renderMobileSheet() {
        if (!refs.mobileSheet || !refs.mobileSheetContent) {
            return;
        }
        if (!state.mobileSheet || !(state.mobileSheet === "actions" ? isTabletScreen() : isSmallScreen())) {
            refs.mobileSheet.hidden = true;
            refs.mobileSheetContent.innerHTML = "";
            syncPlannerModalState();
            return;
        }
        var branch = branchById.get(state.activeBranchId);
        if (!branch) {
            refs.mobileSheet.hidden = true;
            refs.mobileSheetContent.innerHTML = "";
            syncPlannerModalState();
            return;
        }
        refs.mobileSheet.hidden = false;
        if (state.mobileSheet === "actions") {
            refs.mobileSheetContent.innerHTML = '<div class="planner-sheet-head"><h2 id="planner-sheet-title">' + escapeHtml(plannerText("actions")) + '</h2></div>' +
                '<div class="planner-sheet-actions"><button type="button" class="planner-button planner-button--muted" data-clear-all-targets>' + escapeHtml(refs.clearTargets.textContent) + '</button>' +
                '<button type="button" class="planner-button planner-button--danger" data-reset-all>' + escapeHtml(refs.resetPlanner.textContent) + '</button></div>';
        } else if (state.mobileSheet === "table") {
            refs.mobileSheetContent.innerHTML = [
                '<div class="planner-sheet-head">',
                '<h2 id="planner-sheet-title">', escapeHtml(plannerText("branchTableTitle", { branch: branch.name })), "</h2>",
                '<p>' + escapeHtml(plannerText("tableDescription")) + '</p>',
                "</div>",
                renderMobileListMarkup(branch)
            ].join("");
        } else {
            refs.mobileSheetContent.innerHTML = [
                '<div class="planner-sheet-head">',
                '<h2 id="planner-sheet-title">', escapeHtml(plannerText("branchStatsTitle", { branch: branch.name })), "</h2>",
                '<p>' + escapeHtml(plannerText("statsDescription")) + '</p>',
                "</div>",
                renderStatsMarkup(aggregateStats(branch))
            ].join("");
        }
        syncPlannerModalState();
    }

    function handlePlannerClick(event) {
        if (event.target.closest("[data-clear-all-targets], [data-reset-all]")) {
            var reset = event.target.closest("[data-reset-all]");
            closeMobileSheet();
            (reset ? refs.resetPlanner : refs.clearTargets).click();
            return;
        }
        var statToggle = event.target.closest("[data-toggle-stats]");
        if (statToggle) {
            openStatsControl(event.target.closest("[data-toggle-stats]"));
            return;
        }
        var viewButton = event.target.closest("[data-view]");
        if (viewButton) {
            openViewControl(viewButton);
            return;
        }
        var actionEl = event.target.closest("[data-action]");
        if (!actionEl) {
            return;
        }
        var action = actionEl.getAttribute("data-action");
        var key = actionEl.getAttribute("data-key");
        var branchId = actionEl.getAttribute("data-branch-id");
        var level = Number(actionEl.getAttribute("data-level") || 0);
        var applied = false;

        if ((action === "open-node" || action === "open-required") && key) {
            var wasDrawerOpen = !refs.drawer.hidden;
            if (state.mobileSheet === "table") {
                // Keep the original table button as the outer return target.
                tableLauncher = { key: key, top: actionEl.getBoundingClientRect().top };
                state.mobileSheet = null;
                refs.mobileSheet.hidden = true;
            } else if (!isPlannerModalOpen()) {
                plannerModalReturnFocus = actionEl;
                plannerModalReturnSnapshot = plannerFocus(actionEl);
            }
            state.selectedKey = key;
            renderDrawer();
            if (!wasDrawerOpen) {
                focusPlannerModal(refs.drawer);
            }
            return;
        }
        if (action === "clear-tree") {
            var branch = branchById.get(state.activeBranchId);
            if (actionEl.disabled || !window.confirm(plannerText("confirmClearTree", {branch: branch.name}))) return;
            undoPlan = null;
            beforeComplete.clear();
            branch.nodes.forEach(function (node) { delete state.levels[nodeKey(branch.id, node.id)]; });
            clearBranchTargets(branch.id);
            saveState();
            render();
            focusActiveBranch();
            return;
        }
        if (action === "clear-branch-targets" && branchId) {
            rememberChange();
            clearBranchTargets(branchId);
            saveState();
            render(actionEl);
            return;
        }
        if (key && nodeByKey.has(key)) {
            var treeEdit = isSmallScreen() && actionEl.closest(".tree-node");
            applied = applyNodeAction(action, key, level, actionEl);
            if (!applied) {
                return;
            }
            var source = state.view === "table" ? "table_node" : "tree_node";
            render(actionEl);
            saveState(function (persisted) {
                if (persisted) trackMeaningfulUse(source);
                if (treeEdit) {
                    // Summary and support can shift the touched card past the navigation.
                    var card = refs.plannerView.querySelector('.tree-node-open[data-key="' + key + '"]');
                    if (card) card.scrollIntoView({block: "nearest", inline: "nearest"});
                }
            });
        }
    }

    function openStatsControl(control) {
        if (isSmallScreen()) {
            openMobileSheet("stats", control);
            return;
        }
        state.statsOpen = !state.statsOpen;
        saveState();
        render(control);
    }

    function openViewControl(button) {
        if (isSmallScreen() && button.getAttribute("data-view") === "table") {
            openMobileSheet("table", button);
            return;
        }
        state.view = button.getAttribute("data-view") === "table" ? "table" : "tree";
        saveState();
        render(button);
    }

    function handlePlannerChange(event) {
        var select = event.target.closest("[data-level-select]");
        if (!select) {
            return;
        }
        var key = select.getAttribute("data-key");
        var mode = select.getAttribute("data-level-select");
        var level = Number(select.value || 0);
        if (!key || !nodeByKey.has(key)) {
            return;
        }
        var previous = snapshotPlan();
        var changed = false;
        if (mode === "completed") {
            changed = setCompletedLevel(key, level);
        } else {
            changed = chooseTargetLevel(key, level);
            if (!changed) select.value = String(state.goals[key] || getTarget(key));
        }
        if (!changed) {
            return;
        }
        undoPlan = previous;
        beforeComplete.clear();
        render(select);
        saveState(function (persisted) {
            if (persisted) trackMeaningfulUse(mode === "completed" ? "level_select" : "target_select");
        });
    }

    function getTreeScrollPosition() {
        if (state.view !== "tree") {
            return null;
        }
        var scroll = refs.plannerView.querySelector(".tree-scroll");
        return scroll ? { left: scroll.scrollLeft, top: scroll.scrollTop } : null;
    }

    function restoreTreeScrollPosition(position) {
        if (!position) {
            return;
        }
        var scroll = refs.plannerView.querySelector(".tree-scroll");
        if (!scroll) {
            return;
        }
        scroll.scrollLeft = position.left;
        scroll.scrollTop = position.top;
    }

    function applyNodeAction(action, key, level, element) {
        if (action === "toggle-complete" && beforeComplete.has(key)) return undoChange();
        var tick = undoPlan && undoPlan.checkedLevel;
        if (action === "toggle-level" && !element.checked && tick && tick.key === key && tick.level === level) return undoChange();
        var prev = undoPlan;
        var prevComplete = beforeComplete;
        beforeComplete = new Map();
        rememberChange();
        if (changeNode(action, key, level, element)) return true;
        undoPlan = prev;
        beforeComplete = prevComplete;
        return false;
    }

    function changeNode(action, key, level, element) {
        var item = nodeByKey.get(key);
        var done = getLevel(key);
        if (action === "toggle-complete") {
            if (done < item.node.maxLevel) {
                var previous = done;
                var changed = setCompletedLevel(key, item.node.maxLevel);
                beforeComplete.set(key, previous);
                return changed;
            }
            return setCompletedLevel(key, 0);
        } else if (action === "toggle-level") {
            if (element.checked) undoPlan.checkedLevel = {key: key, level: level};
            return setCompletedLevel(key, element.checked ? level : level - 1);
        } else if (action === "target-level") {
            return chooseTargetLevel(key, state.goals[key] === level ? 0 : level);
        } else if (action === "inc") {
            return setCompletedLevel(key, done + 1);
        } else if (action === "dec") {
            return setCompletedLevel(key, done - 1);
        } else if (action === "max") {
            return setCompletedLevel(key, item.node.maxLevel);
        } else if (action === "clear") {
            var targetRemoved = state.goals[key] > 0;
            setCompletedLevel(key, 0);
            delete state.goals[key];
            rebuildTargets();
            return done > 0 || targetRemoved;
        } else if (action === "plan-max") {
            return chooseTargetLevel(key, item.node.maxLevel);
        } else if (action === "clear-target") {
            return setTargetLevel(key, 0);
        } else if (action === "complete-parents") {
            if (!completeAncestors(item.branch, item.node, done)) return false;
            rebuildTargets();
            return true;
        }
    }

    function setCompletedLevel(key, level) {
        var item = nodeByKey.get(key);
        if (!item) {
            return false;
        }
        var previous = getLevel(key);
        var next = clampLevel(level, item.node.maxLevel);
        if (previous === next) {
            return false;
        }
        beforeComplete.delete(key);
        if (next > 0) {
            state.levels[key] = next;
        } else {
            delete state.levels[key];
        }
        if (state.autoParents && next > previous) completeAncestors(item.branch, item.node, next);
        rebuildTargets();
        return true;
    }

    function chooseTargetLevel(key, level) {
        var item = nodeByKey.get(key);
        if (level > getLevel(key) && !state.goals[key] && item.branch.nodes.some(function (node) {
            return state.goals[nodeKey(item.branch.id, node.id)];
        }) && !window.confirm(plannerText("replaceTarget", {node: item.node.name, level: level}))) return false;
        return setTargetLevel(key, level);
    }

    function setTargetLevel(key, level) {
        var item = nodeByKey.get(key);
        if (!item) {
            return false;
        }
        var next = clampLevel(level, item.node.maxLevel);
        var previous = state.goals[key] || 0;
        if (next === previous || (level !== 0 && next <= getLevel(key))) {
            return false;
        }
        if (next) {
            if (!previous) clearBranchTargets(item.branch.id);
            state.goals[key] = next;
        } else {
            delete state.goals[key];
        }
        delete state.previousTargets[key];
        rebuildTargets();
        return true;
    }

    function rebuildTargets() {
        state.targets = {};
        Object.keys(state.goals).forEach(function (key) {
            var item = nodeByKey.get(key);
            var level = state.goals[key];
            if (level <= getLevel(key)) {
                delete state.goals[key];
                return;
            }
            state.targets[key] = Math.max(getTarget(key), level);
            targetAncestors(item.branch, item.node, level);
        });
    }

    function completeAncestors(branch, node, level) {
        var changed = false;
        walkRequiredAncestors(branch, node, level, function (parent, requiredLevel) {
            var key = nodeKey(branch.id, parent.id);
            if (getLevel(key) < requiredLevel) {
                beforeComplete.delete(key);
                state.levels[key] = requiredLevel;
                changed = true;
            }
        });
        return changed;
    }

    function targetAncestors(branch, node, level, targets) {
        targets = targets || state.targets;
        var changed = false;
        walkRequiredAncestors(branch, node, level, function (parent, requiredLevel) {
            var key = nodeKey(branch.id, parent.id);
            if (getLevel(key) < requiredLevel && getTarget(key, targets) < requiredLevel) {
                targets[key] = requiredLevel;
                changed = true;
            }
        });
        return changed;
    }

    function requiredParentLevel(child, parent, childRequiredLevel) {
        var link = child.requires.find(function (item) { return item.id === parent.id; });
        var steps = childRequiredLevel - (link.from || 1) + 1;
        if (steps <= 0) return 0;
        return link.follow ? Math.min(steps, link.level) : link.level;
    }

    function walkRequiredAncestors(branch, node, level, callback, legacy) {
        if (!level) return;
        var nodeMap = branchMaps.get(branch.id);
        var bestRequired = new Map();
        var oldParents = legacy === "preNovember" && preNovemberParents[branch.id];
        function visit(current, currentRequiredLevel) {
            var parents = oldParents && oldParents[current.id] || current.parents;
            (parents || []).forEach(function (parentId) {
                if (!nodeMap.has(parentId)) {
                    return;
                }
                var parent = nodeMap.get(parentId);
                var requiredLevel = oldParents ? parent.maxLevel : requiredParentLevel(current, parent, currentRequiredLevel);
                if (legacy === "november" && requiredLevel) {
                    requiredLevel = current.requires.find(function (link) { return link.id === parentId; }).level;
                }
                var previous = bestRequired.get(parentId) || 0;
                if (requiredLevel <= previous) {
                    return;
                }
                bestRequired.set(parentId, requiredLevel);
                callback(parent, requiredLevel);
                visit(parent, requiredLevel);
            });
        }
        visit(node, clampLevel(level, node.maxLevel));
    }

    function clearAllTargets() {
        state.goals = {};
        state.previousTargets = {};
        state.targets = {};
    }

    function clearBranchTargets(branchId) {
        var branch = branchById.get(branchId);
        var changed = false;
        if (!branch) {
            return false;
        }
        branch.nodes.forEach(function (node) {
            var key = nodeKey(branch.id, node.id);
            delete state.goals[key];
            delete state.previousTargets[key];
            if (state.targets[key]) {
                delete state.targets[key];
                changed = true;
            }
        });
        return changed;
    }

    function calculateTotals(branchList, targets) {
        var totals = {
            completedResources: {badgeCost: 0, electricityCost: 0, zentCost: 0, researchTime: 0},
            plannedResources: {badgeCost: 0, electricityCost: 0, zentCost: 0, researchTime: 0},
            remainingResources: {badgeCost: 0, electricityCost: 0, zentCost: 0, researchTime: 0},
            completedBadges: 0,
            plannedBadges: 0,
            remainingBadges: 0,
            completedLevels: 0,
            targetLevels: 0,
            totalLevels: 0
        };
        branchList.forEach(function (branch) {
            branch.nodes.forEach(function (node) {
                var key = nodeKey(branch.id, node.id);
                var done = getLevel(key);
                var target = getTarget(key, targets);
                Object.keys(totals.completedResources).forEach(function (field) {
                    totals.completedResources[field] += rangeCost(node, 0, done, field);
                    totals.plannedResources[field] += rangeCost(node, done, target, field);
                    totals.remainingResources[field] += rangeCost(node, done, node.maxLevel, field);
                });
                totals.completedBadges += costToLevel(node, done);
                totals.plannedBadges += target > done ? rangeCost(node, done, target) : 0;
                totals.remainingBadges += node.totalBadges - costToLevel(node, done);
                totals.completedLevels += done;
                totals.targetLevels += target > done ? target - done : 0;
                totals.totalLevels += node.maxLevel;
            });
        });
        return totals;
    }

    function dependencyWarnings(branch) {
        var messages = [];
        var keys = new Set();
        var nodeMap = branchMaps.get(branch.id);
        branch.nodes.forEach(function (node) {
            var key = nodeKey(branch.id, node.id);
            var done = getLevel(key);
            var target = getTarget(key);
            if (!node.parents || node.parents.length === 0 || (done === 0 && target === 0)) {
                return;
            }
            var missingCompleted = [];
            node.parents.forEach(function (parentId) {
                var parent = nodeMap.get(parentId);
                if (!parent) {
                    return;
                }
                var parentKey = nodeKey(branch.id, parentId);
                var parentRequired = requiredParentLevel(node, parent, done);
                if (done > 0 && getLevel(parentKey) < parentRequired) {
                    missingCompleted.push(parent.name + " " + parentRequired + "/" + parent.maxLevel);
                }
            });
            if (missingCompleted.length) {
                keys.add(key);
                messages.push(plannerText("missingPrerequisites", { node: node.name, requirements: missingCompleted.join(", ") }));
            }
        });
        return { messages: messages, keys: keys };
    }

    function aggregateStats(branch) {
        var statsByKey = new Map();
        branch.nodes.forEach(function (node) {
            var done = getLevel(nodeKey(branch.id, node.id));
            (node.stats || []).forEach(function (stat) {
                if (!stat || stat.format === "text") {
                    return;
                }
                if (!statsByKey.has(stat.key)) {
                    statsByKey.set(stat.key, {
                        key: stat.key,
                        label: stat.label || stat.key,
                        format: stat.format || "number",
                        earned: 0,
                        target: 0,
                        total: 0
                    });
                }
                var item = statsByKey.get(stat.key);
                var key = nodeKey(branch.id, node.id);
                var target = Math.max(done, getTarget(key));
                item.total += Number(stat.values && stat.values[node.maxLevel - 1] || 0);
                item.earned += done > 0 ? Number(stat.values && stat.values[done - 1] || 0) : 0;
                item.target += target > 0 ? Number(stat.values && stat.values[target - 1] || 0) : 0;
            });
        });
        return Array.from(statsByKey.values()).sort(function (a, b) {
            if (a.key === "power") return -1;
            if (b.key === "power") return 1;
            var ar = a.total ? a.target / a.total : 0;
            var br = b.total ? b.target / b.total : 0;
            return br - ar || a.label.localeCompare(b.label);
        });
    }

    function treeLayout(branch, size) {
        if (window.matchMedia("(max-width: 640px)").matches) {
            return mobileTreeLayout(branch, size);
        }
        if (isTabletScreen()) {
            return tabletTreeLayout(branch, size);
        }
        var rows = treeRows(branch);
        var nodeWidth = size.nodeWidth;
        var nodeHeight = size.nodeHeight;
        var padding = size.padding;
        var xScale = 2.35;
        var yScale = 2.05;
        var minXGap = Infinity;
        rows.forEach(function (row) {
            row.nodes.forEach(function (node, index) {
                if (index) minXGap = Math.min(minXGap, node.position.x - row.nodes[index - 1].position.x);
            });
        });
        var minYGap = Infinity;
        rows.forEach(function (row, index) {
            if (index) minYGap = Math.min(minYGap, row.y - rows[index - 1].y);
        });
        var xs = branch.nodes.map(function (node) { return node.position && Number(node.position.x) || 0; });
        var minX = Math.min.apply(Math, xs);
        var maxX = Math.max.apply(Math, xs);
        var minY = rows[0].y;
        var maxY = rows[rows.length - 1].y;
        var viewWidth = treeViewportWidth();
        if (maxX > minX) {
            xScale = Math.min(xScale, Math.max(0, viewWidth - nodeWidth - padding * 2) / (maxX - minX));
        }
        if (minXGap > 0 && isFinite(minXGap)) xScale = Math.max(xScale, (nodeWidth + size.minGap) / minXGap);
        if (isFinite(minYGap)) yScale = Math.max(yScale, (nodeHeight + size.rowSpace) / minYGap);
        var points = new Map();
        branch.nodes.forEach(function (node) {
            points.set(node.id, {
                x: ((node.position && Number(node.position.x) || 0) - minX) * xScale + padding,
                y: ((node.position && Number(node.position.y) || 0) - minY) * yScale + padding
            });
        });
        return {
            nodeWidth: nodeWidth, nodeHeight: nodeHeight,
            width: (maxX - minX) * xScale + nodeWidth + padding * 2,
            height: (maxY - minY) * yScale + nodeHeight + padding * 2,
            points: points
        };
    }

    function treeRows(branch) {
        var rows = new Map();
        branch.nodes.forEach(function (node) {
            var y = node.position && Number(node.position.y) || 0;
            if (!rows.has(y)) rows.set(y, { y: y, nodes: [] });
            rows.get(y).nodes.push(node);
        });
        return Array.from(rows.values()).sort(function (a, b) { return a.y - b.y; }).map(function (row) {
            row.nodes.sort(function (a, b) {
                var ax = a.position && Number(a.position.x) || 0;
                var bx = b.position && Number(b.position.x) || 0;
                return ax - bx || a.name.localeCompare(b.name);
            });
            return row;
        });
    }

    function tabletTreeLayout(branch, size) {
        return mobileTreeLayout(branch, size);
    }

    function mobileTreeLayout(branch, size) {
        var rows = treeRows(branch);
        var width = treeViewportWidth();
        rows.forEach(function (row) {
            width = Math.max(width, row.nodes.length * size.nodeWidth + (row.nodes.length - 1) * size.minGap + size.padding * 2);
        });
        var rowGap = size.nodeHeight + size.rowSpace;
        var points = new Map();
        rows.forEach(function (row, rowIndex) {
            var count = row.nodes.length;
            var usable = width - size.padding * 2 - size.nodeWidth;
            row.nodes.forEach(function (node, index) {
                points.set(node.id, {
                    x: count === 1 ? (width - size.nodeWidth) / 2 : size.padding + usable * index / (count - 1),
                    y: size.padding + rowIndex * rowGap
                });
            });
        });
        return {
            nodeWidth: size.nodeWidth, nodeHeight: size.nodeHeight,
            width: width, height: size.padding * 2 + (rows.length - 1) * rowGap + size.nodeHeight,
            points: points
        };
    }

    function levelSelect(mode, key, value, maxLevel) {
        var options = [];
        var isTarget = mode === "target";
        var done = getLevel(key);
        var required = isTarget && value > done && !state.goals[key];
        var label = plannerText(isTarget ? "target" : "done") + " – " + nodeByKey.get(key).node.name;
        if (required) label += " · " + plannerText("requiredLevel", {level: value});
        for (var level = 0; level <= maxLevel; level += 1) {
            var disabled = isTarget && (level === 0 ? required : level <= done);
            options.push('<option value="' + level + '"' + (level === value ? " selected" : "") + (disabled ? " disabled" : "") + ">" +
                (isTarget && level === 0 ? state.goals[key] ? escapeHtml(plannerText("clearTarget")) : "—" :
                    (required && level === value ? "↳ " : "") + level) + "</option>");
        }
        return '<select aria-label="' + escapeAttr(label) + '" data-level-select="' + mode + '" data-key="' + escapeAttr(key) + '">' + options.join("") + "</select>";
    }

    function miniButton(action, key, label, accessibleLabel, disabled) {
        return '<button type="button" class="mini-button" data-action="' + action + '" data-key="' + escapeAttr(key) + '"' + (accessibleLabel ? ' aria-label="' + escapeAttr(accessibleLabel) + '"' : '') + (disabled ? ' disabled' : '') + '>' + escapeHtml(label) + "</button>";
    }

    function nodeStats(node) {
        return (node.stats || []).filter(function (stat) {
            return stat && Array.isArray(stat.values) && stat.values.length;
        });
    }

    function statLabel(stat) {
        return (stat.key === "power" ? plannerText("power") : (plannerStatStrings[plannerLocale.code] || {})[stat.key] || stat.label).replace(/\.+$/, "");
    }

    function renderBonus(node, done, target) {
        var next = target > done ? target : Math.min(done + 1, node.maxLevel);
        return '<section class="drawer-bonus"><h3>' + escapeHtml(plannerText("bonus")) + '</h3>' + nodeStats(node).map(function (stat) {
            if (stat.format === "text") {
                var unlock = stat.values[next - 1];
                return unlock ? '<p>' + escapeHtml(plannerText("unlocks", {name: unlock})) + '</p>' : "";
            }
            var current = "+" + formatStat(done ? stat.values[done - 1] : 0, stat.format);
            var value = current + (next > done ? " → +" + formatStat(stat.values[next - 1], stat.format) : "");
            return '<p><span>' + escapeHtml(statLabel(stat)) + '</span><strong>' + escapeHtml(value) + '</strong></p>';
        }).join("") + '</section>';
    }

    function levelBonus(node, index) {
        return nodeStats(node).filter(function (stat) { return stat.key !== "power"; }).map(function (stat) {
            var value = stat.values[index];
            if (stat.format === "text") return value ? '<span>' + escapeHtml(plannerText("unlocks", {name: value})) + '</span>' : "";
            return '<span aria-label="' + escapeAttr(statLabel(stat) + ": " + formatStat(value, stat.format)) + '" title="' + escapeAttr(statLabel(stat)) + '">+' + escapeHtml(formatStat(value, stat.format)) + '</span>';
        }).join("");
    }

    function getLevel(key) {
        var item = nodeByKey.get(key);
        return item ? clampLevel(Number(state.levels[key] || 0), item.node.maxLevel) : 0;
    }

    function getTarget(key, targets) {
        var item = nodeByKey.get(key);
        return item ? clampLevel(Number((targets || state.targets)[key] || 0), item.node.maxLevel) : 0;
    }

    function costToLevel(node, level) {
        return rangeCost(node, 0, clampLevel(level, node.maxLevel));
    }

    function rangeCost(node, fromLevel, toLevel, field) {
        var from = clampLevel(fromLevel, node.maxLevel);
        var to = clampLevel(toLevel, node.maxLevel);
        if (to <= from) {
            return 0;
        }
        return node[field || "badgeCost"].slice(from, to).reduce(function (sum, cost) {
            return sum + (field === "researchTime" && researchSpeed !== null ? researchSeconds(Number(cost || 0), researchSpeed) : Number(cost || 0));
        }, 0);
    }

    function nodeResources(node, from, to) {
        var costs = {};
        ["badgeCost", "electricityCost", "zentCost", "researchTime"].forEach(function (field) {
            costs[field] = rangeCost(node, from, to, field);
        });
        return costs;
    }

    function formatTime(seconds) {
        var units = [[86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]];
        var largest = units.findIndex(function (unit) { return seconds >= unit[0]; });
        // Round on the immediately smaller unit, including when its value is zero.
        var precision = largest >= 0 && largest < units.length - 1 ? units[largest + 1][0] : 1;
        var remaining = Math.round(seconds / precision) * precision;
        var parts = [];
        units.forEach(function (unit) {
            var value = Math.floor(remaining / unit[0]);
            remaining %= unit[0];
            if (value) parts.push(formatNumber(value) + " " + plannerText(unit[1]));
        });
        return parts.slice(0, 2).join(" ") || "0 " + plannerText("second");
    }

    function resourceIcon(kind) {
        if (kind === "time") return '<svg class="planner-resource-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
        return '<img class="planner-resource-icon" src="/assets/items/' + kind + '.webp" width="18" height="18" alt="" role="presentation" aria-hidden="true" decoding="async">';
    }

    function formatCompactNumber(amount) {
        var units = [[1e9, "G"], [1e6, "M"], [1e3, "K"]];
        var unit = units.find(function (entry) { return amount >= entry[0]; });
        if (!unit) return formatNumber(amount);
        var rounded = Math.round(amount / unit[0] * 10) / 10;
        // Carry rounding across a suffix boundary (999.99K -> 1M).
        if (rounded >= 1000 && unit[0] < 1e9) { unit = units[units.indexOf(unit) - 1]; rounded = 1; }
        return rounded.toLocaleString(plannerLocale.numberLocale, {maximumFractionDigits: 1, useGrouping: false}) + unit[1];
    }

    function resourceAmount(kind, amount, compact) {
        var value = kind === "time" ? formatTime(amount) : compact !== false ? formatCompactNumber(amount) : formatNumber(amount);
        var exact = kind === "time" ? value : formatNumber(amount);
        return '<span class="resource-amount" role="group" title="' + escapeAttr(exact) + '" aria-label="' + escapeAttr(plannerText(kind) + ": " + exact) + '">' + resourceIcon(kind) + '<span>' + escapeHtml(value) + '</span></span>';
    }

    function resourceAmounts(costs, showBadges, compact, prompt, secondary, spent) {
        var resources = costs.electricityCost || costs.zentCost ? resourceAmount("electricity", costs.electricityCost, compact) + resourceAmount("zent", costs.zentCost, compact) : "";
        if (!spent && researchSpeed !== null && costs.researchTime) resources += resourceAmount("time", costs.researchTime);
        if (prompt) resources += speedPrompt();
        return '<span class="resource-amounts' + (showBadges ? ' resource-amounts--badges' : '') + '">' +
            (showBadges ? costs.badgeCost ? badgeAmount(costs.badgeCost) : "0" : "") +
            '<span class="resource-line' + (showBadges || secondary ? ' resource-line--secondary' : '') + '">' + resources + '</span></span>';
    }

    function copyShareLink() {
        var payload = {
            v: 3,
            b: state.activeBranchId,
            view: state.view,
            a: state.autoParents ? 1 : 0,
            l: packLevels(state.levels),
            t: packLevels(state.goals)
        };
        var url = new URL(window.location.href);
        url.search = "";
        url.searchParams.set("p", base64UrlEncode(JSON.stringify(payload)));
        var link = url.toString();

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(link).then(function () {
                setStatus(plannerText("shareCopied"));
                if (hasPlannerProgress()) trackPlannerUse("share_success", "share");
            }).catch(function () {
                fallbackCopy(link);
            });
        } else {
            fallbackCopy(link);
        }
    }

    function fallbackCopy(link) {
        var field = document.createElement("textarea");
        field.value = link;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        var focused = document.activeElement;
        document.body.appendChild(field);
        field.select();
        var copied = false;
        try {
            copied = document.execCommand("copy");
        } catch (error) {
            copied = false;
        }
        field.remove();
        if (focused && focused.isConnected) focused.focus({preventScroll: true});
        if (copied) {
            setStatus(plannerText("shareCopied"));
            if (hasPlannerProgress()) trackPlannerUse("share_success", "share");
            return;
        }
        window.prompt(plannerText("sharePrompt"), link);
        setStatus(plannerText("shareReady"));
    }

    function closeDrawer() {
        var closingKey = state.selectedKey;
        state.selectedKey = null;
        refs.drawer.hidden = true;
        refs.drawerContent.innerHTML = "";
        var launcher = tableLauncher;
        tableLauncher = null;
        if (launcher && launcher.key === closingKey && isSmallScreen()) {
            state.mobileSheet = "table";
            renderMobileSheet();
            var row = Array.from(refs.mobileSheetContent.querySelectorAll('[data-action="open-node"]')).find(function (button) {
                return button.getAttribute("data-key") === closingKey;
            });
            if (row) {
                // An edit can change the height of earlier rows.
                var panel = refs.mobileSheet.querySelector("[role=dialog]");
                panel.scrollTop += row.getBoundingClientRect().top - launcher.top;
                row.focus({preventScroll: true});
            } else {
                focusPlannerModal(refs.mobileSheet);
            }
            return;
        }
        syncPlannerModalState();
        restorePlannerModalFocus(closingKey);
    }

    function isPlannerModalOpen() {
        return !refs.drawer.hidden || (refs.mobileSheet && !refs.mobileSheet.hidden);
    }

    function syncPlannerModalState() {
        var isOpen = isPlannerModalOpen();
        document.documentElement.classList.toggle("planner-modal-open", isOpen);
        document.body.classList.toggle("planner-modal-open", isOpen);
        if (refs.saveWarning) renderSaveWarning();
    }

    function focusPlannerModal(container) {
        var panel = container && container.querySelector("[role=dialog]");
        var closeButton = container && container.querySelector("button[data-close-drawer], button[data-close-sheet]");
        if (panel) {
            panel.scrollTop = 0;
        }
        if (closeButton) {
            closeButton.focus({ preventScroll: true });
        }
    }

    function restorePlannerModalFocus(nodeKeyToRestore) {
        if (isPlannerModalOpen()) {
            return;
        }
        var target = plannerModalReturnFocus;
        var snapshot = plannerModalReturnSnapshot;
        plannerModalReturnFocus = plannerModalReturnSnapshot = null;
        if ((!target || !target.isConnected) && nodeKeyToRestore) {
            target = Array.prototype.slice.call(document.querySelectorAll('[data-action="open-node"]')).find(function (element) {
                return element.getAttribute("data-key") === nodeKeyToRestore;
            });
        }
        if (target && !target.isConnected) {
            restorePlannerFocus(snapshot);
            return;
        }
        if (target && target.isConnected && typeof target.focus === "function") {
            target.focus({ preventScroll: true });
        }
    }

    function handlePlannerModalKeydown(event) {
        var activeModal = !refs.drawer.hidden ? refs.drawer : refs.mobileSheet && !refs.mobileSheet.hidden ? refs.mobileSheet : null;
        if (!activeModal) {
            return;
        }
        if (event.key === "Escape") {
            event.preventDefault();
            if (activeModal === refs.drawer) {
                closeDrawer();
            } else {
                closeMobileSheet();
            }
            return;
        }
        if (event.key !== "Tab") {
            return;
        }
        var focusable = Array.prototype.slice.call(activeModal.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(function (element) {
            return element.offsetParent !== null;
        });
        if (!focusable.length) {
            return;
        }
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (!activeModal.contains(document.activeElement)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    // Keep an unreadable record as an opaque string. Only confirmed Reset
    // may replace the exact bytes seen on load. Storage access errors must
    // still reach the save handler, never masquerade as an empty plan.
    function readStoredPlan() {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw == null) return null;
        try {
            var plan = JSON.parse(raw);
            // Older saves can omit maps (especially goals). A present but
            // malformed map must not be normalized to {} on the next save.
            if (plan && plan.v === 3 && progressFields.concat("targets").every(function (field) {
                var map = plan[field];
                return map === undefined || (map && typeof map === "object" && !Array.isArray(map) &&
                    Object.values(map).every(function (level) { return Number.isInteger(level) && level >= 0; }));
            })) return plan;
        } catch (error) { /* Preserve the unreadable value until Reset. */ }
        return raw;
    }

    function readJsonStorage(key) {
        try {
            if (key === STORAGE_KEY) return readStoredPlan();
            return JSON.parse(localStorage.getItem(key) || "null");
        } catch (error) {
            return null;
        }
    }

    function migrateLegacyMap(value, targetName) {
        if (!value || typeof value !== "object") {
            return;
        }
        Object.keys(value).forEach(function (key) {
            var item = nodeByKey.get(key);
            if (value[key] && item) {
                state[targetName][key] = item.node.maxLevel;
            }
        });
    }

    function cleanLevelMap(value) {
        var out = {};
        if (!value || typeof value !== "object") {
            return out;
        }
        Object.keys(value).forEach(function (key) {
            var item = nodeByKey.get(key);
            var level = item ? clampLevel(Number(value[key] || 0), item.node.maxLevel) : 0;
            if (level > 0) {
                out[key] = level;
            }
        });
        return out;
    }

    // One base-36 digit per stable slot. Future IDs and larger levels travel
    // as named rows so a data update cannot silently drop a player's progress.
    function packLevels(map) {
        var digits = new Array(shareSlots.length).fill("0");
        var extra = [];
        Object.keys(map).forEach(function (key) {
            var level = map[key];
            if (!level) return;
            var slot = shareSlots.indexOf(key);
            if (slot < 0 || level >= 36) extra.push(key.split(":").concat(level));
            else digits[slot] = level.toString(36);
        });
        return [digits.join("").replace(/0+$/, "")].concat(extra);
    }

    function unpackLevels(encoded) {
        if (!Array.isArray(encoded) || typeof encoded[0] !== "string"
            || encoded[0].length > shareSlots.length || /[^0-9a-z]/.test(encoded[0])) throw Error();
        var rows = encoded.slice(1);
        for (var i = 0; i < encoded[0].length; i++) {
            var level = parseInt(encoded[0][i], 36);
            if (level) rows.push(shareSlots[i].split(":").concat(level));
        }
        return rows;
    }

    function arrayToLevelMap(value) {
        var out = {};
        if (!Array.isArray(value)) {
            return out;
        }
        value.forEach(function (row) {
            if (!Array.isArray(row) || row.length < 3) {
                return;
            }
            var key = nodeKey(row[0], row[1]);
            var item = nodeByKey.get(key);
            var level = item ? clampLevel(Number(row[2] || 0), item.node.maxLevel) : 0;
            if (level > 0) {
                out[key] = level;
            }
        });
        return out;
    }

    function arrayToBooleanMap(value) {
        var out = {};
        if (Array.isArray(value)) {
            value.forEach(function (key) {
                out[key] = true;
            });
        }
        return out;
    }

    function nodeKey(branchId, nodeId) {
        return branchId + ":" + nodeId;
    }

    function findNodeName(branch, nodeId) {
        var nodeMap = branchMaps.get(branch.id);
        return nodeMap && nodeMap.has(nodeId) ? nodeMap.get(nodeId).name : nodeId;
    }

    function initials(name) {
        // "Interceptions I" must not look like rank II inside the icon.
        var base = String(name || "?").replace(/\s+\(Lab \d+\)$/, "").replace(/\s+(?:[IVX]+|\d+)$/, "");
        return base.split(/\s+/).filter(Boolean).slice(0, 2).map(function (part) {
            return part.charAt(0).toUpperCase();
        }).join("");
    }

    function clampLevel(value, maxLevel) {
        return Math.max(0, Math.min(Number(maxLevel || 0), Math.round(Number(value || 0))));
    }

    function isSmallScreen() {
        return window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
    }

    function isTabletScreen() {
        return window.matchMedia && window.matchMedia("(max-width: 980px)").matches;
    }

    function hasPlannerProgress() {
        return Object.keys(state.levels).length > 0 || Object.keys(state.targets).length > 0;
    }

    function isPlannerAnalyticsDebug() {
        try {
            var params = new URLSearchParams(window.location.search);
            if (params.get("analytics_debug") === "1") {
                return true;
            }
            return window.localStorage && window.localStorage.getItem("lastz.analyticsDebug") === "1";
        } catch (error) {
            return false;
        }
    }

    function plannerText(key, values) {
        var messages = plannerStrings[plannerLocale.code] || plannerStrings.en;
        var text = messages[key] || plannerStrings.en[key];
        return text.replace(/\{(\w+)\}/g, function (match, name) {
            return values && Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match;
        });
    }

    function localizeUnlock(requirement) {
        var numberedLab = /^Level (\d+) Laboratory No (\d+)$/.exec(requirement);
        if (numberedLab) {
            return plannerText("numberedLabLevel", { level: numberedLab[1], number: numberedLab[2] });
        }
        var lab = /^Lab Level (\d+)$/.exec(requirement);
        return lab ? plannerText("labLevel", { level: lab[1] }) : requirement;
    }

    function badgeAmount(amount, announceUnit) {
        return '<span class="planner-badge-amount"><img class="item-icon" role="presentation" src="/assets/items/badges.webp" width="18" height="18" alt="" aria-hidden="true" decoding="async"><span>' + formatNumber(amount) + '</span>' +
            (announceUnit === false ? "" : '<span class="planner-badge-unit"> ' + escapeHtml(plannerText("badges")) + '</span>') + '</span>';
    }

    function formatNumber(value) {
        return Number(value || 0).toLocaleString(plannerLocale.numberLocale);
    }

    function formatStat(value, format) {
        var number = Number(value || 0);
        if (format === "percent") {
            return formatNumber(number) + "%";
        }
        return formatNumber(number);
    }

    function detectPlannerLocale() {
        var localeMap = {
            "fr": { code: "fr", numberLocale: "fr-FR" },
            "es": { code: "es", numberLocale: "es-ES" }
        };
        var firstSegment = window.location.pathname.split("/").filter(Boolean)[0] || "";
        return localeMap[firstSegment.toLowerCase()] || { code: "en", numberLocale: "en-US" };
    }

    function renderSaveWarning(message) {
        if (!saveFailed) {
            if (refs.saveWarning) refs.saveWarning.remove();
            refs.saveWarning = refs.saveMessage = null;
            return;
        }
        var modal = !refs.drawer.hidden ? refs.drawer : !refs.mobileSheet.hidden ? refs.mobileSheet : null;
        var host = modal ? modal.querySelector("[role=dialog]") : refs.shareStatus.closest(".planner-app");
        if (!host) return;
        if (!refs.saveWarning) {
            refs.saveWarning = document.createElement("div");
            refs.saveWarning.className = "planner-save-warning";
            refs.saveMessage = document.createElement("span");
            refs.saveMessage.setAttribute("role", "status");
            var copy = document.createElement("button");
            copy.type = "button";
            copy.className = "planner-restore";
            copy.textContent = plannerText("copyPlanLink");
            copy.title = plannerText("shareScope");
            copy.addEventListener("click", copyShareLink);
            refs.saveWarning.append(refs.saveMessage, copy);
        }
        if (refs.saveWarning.parentElement !== host) host.prepend(refs.saveWarning);
        var text = plannerText("saveFailed");
        if (message === plannerText("shareCopied")) text += " " + message;
        if (refs.saveMessage.textContent !== text) refs.saveMessage.textContent = text;
    }

    function renderShareStatus(message) {
        renderSaveWarning(message);
        var recovery = Object.keys(state.previousTargets).length ? escapeHtml(plannerText("pathRecalculated")) +
            ' <button type="button" class="planner-restore" data-restore-targets>' + escapeHtml(plannerText("restoreTargets")) + '</button>' +
            ' <button type="button" class="planner-restore" data-keep-targets>' + escapeHtml(plannerText("keepTargets")) + '</button> ' : "";
        if (typeof loadedPlan === "string") {
            trackSaveProblem("damaged");
            recovery += escapeHtml(plannerText("damagedPlan")) +
                ' <button type="button" class="planner-restore" data-reset-damaged>' + escapeHtml(refs.resetPlanner.textContent) + '</button> ';
        }
        if (conflict) trackSaveProblem("other_tab");
        else if (saveFailed && typeof loadedPlan !== "string") trackSaveProblem("write_failed");
        refs.shareStatus.innerHTML = recovery +
            (conflict ? escapeHtml(plannerText("otherTab")) +
                ' <button type="button" class="planner-restore" data-reload-plan>' + escapeHtml(plannerText("reloadPlan")) + '</button> ' : "") +
            (sharedBackup ? escapeHtml(plannerText(preview ? "sharedPreview" : "sharedLoaded")) +
                ' <button type="button" class="planner-restore" data-restore-plan>' + escapeHtml(plannerText("restorePlan")) + '</button>' +
                ' <button type="button" class="planner-restore" data-use-shared>' + escapeHtml(plannerText("saveShared")) + '</button> ' : "") +
            escapeHtml(saveFailed && message === plannerText("shareCopied") ? "" : message || "");
    }

    function setStatus(message) {
        renderShareStatus(message);
        window.clearTimeout(setStatus.timer);
        setStatus.timer = window.setTimeout(function () { renderShareStatus(); }, 3000);
    }

    function base64UrlEncode(value) {
        return btoa(unescape(encodeURIComponent(value)))
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/g, "");
    }

    function base64UrlDecode(value) {
        var padded = value.replace(/-/g, "+").replace(/_/g, "/");
        while (padded.length % 4) {
            padded += "=";
        }
        return decodeURIComponent(escape(atob(padded)));
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function escapeAttr(value) {
        return escapeHtml(value);
    }
}());
