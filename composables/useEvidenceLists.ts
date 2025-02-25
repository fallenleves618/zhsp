export type EvidenceListItem = {
  start_page: number;
};
export const useEvidenceLists = () => {
  const evidenceLists = useState<EvidenceListItem[]>("evidenceLists", () => []);

  const setEvidenceLists = (list: EvidenceListItem[]) => {
    evidenceLists.value = list;
  };

  return {
    evidenceLists,
    setEvidenceLists,
  };
};
