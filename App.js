function answerPerson(input) {
  const text = input.toLowerCase().trim();

  if (
    text.includes("ማን ሰራህ") ||
    text.includes("ማን ሠራህ") ||
    text.includes("የሰራህ") ||
    text.includes("የሠራህ") ||
    text.includes("የፈጠረህ") ||
    text.includes("who made you") ||
    text.includes("who created you")
  ) {
    return t(
      "እኔን የሰራኝ ታከለ ዋጋው ነው። እኔ AI BY TAKELE የተባልኩ ዲጂታል ረዳት ነኝ።",
      "I was created by Takele Wagaw. I am AI BY TAKELE, a digital assistant."
    );
  }

  if (
    text.includes("ማን ነህ") ||
    text.includes("ምንድን ነህ") ||
    text.includes("ስምህ") ||
    text.includes("what is your name")
  ) {
    return t(
      "እኔ AI BY TAKELE ነኝ። ጥያቄዎችህን በድምፅ ለመመለስ እና የሚታዩ የፊት ባህሪያትን ለመመርመር ተዘጋጅቻለሁ።",
      "I am AI BY TAKELE. I can respond by voice and analyze visible facial features."
    );
  }

  if (
    text.includes("ምን ታደርጋለህ") ||
    text.includes("ምን ትችላለህ") ||
    text.includes("what can you do")
  ) {
    return t(
      "እኔ የምትናገረውን አዳምጣለሁ። ለምለየው ጥያቄ በድምፅ መልስ እሰጣለሁ። ፎቶ በማንሳትም የሚታዩ የፊት ባህሪያትን መመርመር እችላለሁ።",
      "I can listen, answer recognized questions and analyze visible facial features in photos."
    );
  }

  if (
    text.includes("ሰላም") ||
    text.includes("hello") ||
    text === "hi"
  ) {
    return t(
      "ሰላም። እንዴት ነህ? ምን ልርዳህ?",
      "Hello. How can I help you?"
    );
  }

  if (
    text.includes("እንዴት ነህ") ||
    text.includes("how are you")
  ) {
    return t(
      "በጥሩ ሁኔታ እየሰራሁ ነው። አንተስ እንዴት ነህ?",
      "I am working well. How are you?"
    );
  }

  if (
    text.includes("አመሰግናለሁ") ||
    text.includes("thank")
  ) {
    return t(
      "ምንም አይደል። ሌላ ጥያቄ አለህ?",
      "You are welcome. Do you have another question?"
    );
  }

  return t(
    "ጥያቄህን ሙሉ በሙሉ አልተረዳሁትም። እባክህ በትንሹ በዝርዝር ደግመህ ንገረኝ።",
    "I did not fully understand your question. Please explain it again."
  );
}
