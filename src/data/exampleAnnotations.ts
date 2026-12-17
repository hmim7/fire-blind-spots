/**
 * Example annotations, so the map is not empty before the community contributes.
 * They are invented illustrations of what a contribution could look like and are
 * always shown with an "Example" flag. They are not real reports.
 */
import type { ExampleAnnotation } from "@/lib/annotations";

const NOT_REAL = {
  en: "Example only, not a real report.",
  el: "Μόνο παράδειγμα, όχι πραγματική αναφορά.",
};

export const exampleAnnotations: ExampleAnnotation[] = [
  {
    id: "example-spot-fire",
    fireId: "evros-2023",
    lat: 40.965,
    lng: 25.93,
    title: {
      en: "Spot fire not visible in satellite data",
      el: "Εστία που δεν φαίνεται στα δορυφορικά δεδομένα",
    },
    description: {
      en: `Shows how a volunteer firefighter could mark a small fire that started away from the main front. ${NOT_REAL.en}`,
      el: `Δείχνει πώς ένας εθελοντής πυροσβέστης θα μπορούσε να σημειώσει μια μικρή εστία μακριά από το κύριο μέτωπο. ${NOT_REAL.el}`,
    },
    knowledgeType: "measurement",
    isExample: true,
  },
  {
    id: "example-vulture-roost",
    fireId: "evros-2023",
    lat: 41.128,
    lng: 26.22,
    title: {
      en: "Vulture roost area (Dadia) lost",
      el: "Χάθηκε περιοχή κουρνιάσματος γυπών (Δαδιά)",
    },
    description: {
      en: `Shows how an ecologist could describe a loss that a burned-area figure does not capture. ${NOT_REAL.en}`,
      el: `Δείχνει πώς ένας οικολόγος θα μπορούσε να περιγράψει μια απώλεια που δεν αποτυπώνεται σε έναν αριθμό καμένης έκτασης. ${NOT_REAL.el}`,
    },
    knowledgeType: "interpretation",
    isExample: true,
  },
  {
    id: "example-road-blocked",
    fireId: "evros-2023",
    lat: 40.925,
    lng: 26.12,
    title: {
      en: "Evacuation road blocked",
      el: "Αποκλεισμένος δρόμος εκκένωσης",
    },
    description: {
      en: `Shows how a resident could record what happened on the ground during an evacuation. ${NOT_REAL.en}`,
      el: `Δείχνει πώς ένας κάτοικος θα μπορούσε να καταγράψει τι συνέβη στο έδαφος κατά την εκκένωση. ${NOT_REAL.el}`,
    },
    knowledgeType: "lived",
    isExample: true,
  },
];
