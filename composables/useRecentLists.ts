export type RecentListItem = {
  id: number;
  case_number: string | null;
  case_reason: string | null;
  case_suspect: string | null;
};
export const useRecentLists = () => {
  const maxLength = 4;
  const recenttLists = useState<RecentListItem[]>("recentLists", () => []);
  if (!import.meta.server) {
    const userName = sessionStorage.getItem("userName");
    if (userName) {
      const storeItems = localStorage.getItem(`${userName}`);
      if (storeItems) {
        recenttLists.value = JSON.parse(storeItems);
      } else {
        recenttLists.value = [
          // {
          //   case_number: "12345",
          //   case_reason: "itw",
          //   case_suspect: "12334",
          // },
        ];
      }
    }
  }
  const deleteRecentList = (item: RecentListItem) => {
    const filterArray = recenttLists.value.filter(
      (itemIn) => itemIn.id !== item.id
    );
    recenttLists.value = filterArray;
    storeRecentList();
  };
  const storeRecentList = () => {
    if (!import.meta.server) {
      const userName = sessionStorage.getItem("userName");
      if (recenttLists.value.length > 0 && userName) {
        localStorage.setItem(`${userName}`, JSON.stringify(recenttLists.value));
      }
    }
  };

  const addRecentList = (item: RecentListItem) => {
    const filterArray = recenttLists.value.filter(
      (itemIn) => itemIn.id !== item.id
    );
    recenttLists.value = [item, ...filterArray];
    if (recenttLists.value.length > maxLength) {
      recenttLists.value.pop();
    }
    storeRecentList();
  };

  return {
    recenttLists,
    deleteRecentList,
    addRecentList,
    deleteRecentList,
  };
};
