import { calculateSmartScore, getLevelWeight } from "./scoring.js";
import { getThreads } from "./state.js";

export function enrichThreadsWithScores(threadItems) {
  return threadItems.map((thread) => ({
    ...thread,
    smartScore: calculateSmartScore(thread)
  }));
}

export function getFilteredAndSortedThreads(filters) {
  const threads = getThreads();
  const searchText = filters.searchText.trim().toLowerCase();
  const selectedRisk = filters.risk;
  const selectedUrgency = filters.urgency;
  const selectedPriority = filters.priority;
  const selectedSort = filters.sort;

  let result = enrichThreadsWithScores(threads).filter((thread) => {
    const searchableText = `
      ${thread.subject}
      ${thread.preview}
      ${thread.contact.name}
      ${thread.contact.company}
      ${thread.status}
    `.toLowerCase();

    const matchesSearch = searchableText.includes(searchText);
    const matchesRisk = selectedRisk === "all" || thread.risk.toLowerCase() === selectedRisk;
    const matchesUrgency = selectedUrgency === "all" || thread.urgency.toLowerCase() === selectedUrgency;
    const matchesPriority = selectedPriority === "all" || thread.priority.toLowerCase() === selectedPriority;

    return matchesSearch && matchesRisk && matchesUrgency && matchesPriority;
  });

  result.sort((a, b) => {
    if (selectedSort === "smart-desc") return b.smartScore - a.smartScore;
    if (selectedSort === "smart-asc") return a.smartScore - b.smartScore;
    if (selectedSort === "priority-desc") return getLevelWeight(b.priority) - getLevelWeight(a.priority);
    if (selectedSort === "priority-asc") return getLevelWeight(a.priority) - getLevelWeight(b.priority);
    if (selectedSort === "risk-desc") return getLevelWeight(b.risk) - getLevelWeight(a.risk);
    if (selectedSort === "risk-asc") return getLevelWeight(a.risk) - getLevelWeight(b.risk);
    if (selectedSort === "urgency-desc") return getLevelWeight(b.urgency) - getLevelWeight(a.urgency);
    if (selectedSort === "urgency-asc") return getLevelWeight(a.urgency) - getLevelWeight(b.urgency);
    if (selectedSort === "subject-asc") return a.subject.localeCompare(b.subject);
    if (selectedSort === "subject-desc") return b.subject.localeCompare(a.subject);
    return 0;
  });

  return result;
}

export function getTopRecommendedThread(visibleThreads) {
  if (!visibleThreads.length) return null;
  return [...visibleThreads].sort((a, b) => b.smartScore - a.smartScore)[0];
}