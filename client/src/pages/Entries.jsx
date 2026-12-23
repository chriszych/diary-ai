import { useContext } from "react";
import Entry from "../components/Entry";
import CreateArea from "../components/CreateArea";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { UserContext } from "../context/userContext";

function Entries() {
  const { user } = useContext(UserContext);

  const {
    data: entries = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["entries", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const response = await axios.get("/api/entries", {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during fetching entries from server"
        );
      }

      if (!Array.isArray(response.data.data)) {
        throw new Error("Received invalid data format from server");
      }
      
      return response.data.data || [];
    },
  });

  if (isPending) {
    return <div className="text-center mt-5">Loading entries...</div>;
  }

  return (
    <>
    <div className="entries-creator">
      <CreateArea />
      </div>
      <div className="entries-container">
      <div>
        {entries.length === 0 ? (
          <p className="empty-info">You don't have your entries yet.</p>
        ) : (
          entries.map((entryItem, index) => (
            <Entry
              key={entryItem.id || index}
              title={entryItem.title}
              id={entryItem.id}
              content={entryItem.content || entryItem.text}
              // createdAt={new Date(entryItem.createdAt).toLocaleString("pl-PL")}
              // updatedAt={new Date(entryItem.updatedAt).toLocaleString("pl-PL")}
              createdAt={entryItem.createdAt}
              updatedAt={entryItem.updatedAt}
            />
          ))
        )}
      </div>
    </div>
    </>
  );
}

export default Entries;
