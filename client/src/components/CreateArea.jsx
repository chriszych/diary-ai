import React, { useState, useContext } from "react";
import AddIcon from "@mui/icons-material/Add";
import { Fab, Zoom, CircularProgress } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../context/userContext";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { entrySchema } from "../../../shared/index.js";

function CreateArea() {
  const { user } = useContext(UserContext);
  const [isExpanded, setExpanded] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  const { mutate: addEntry, isPending } = useMutation({
    mutationFn: async (newEntry) => {
      const response = await axios.post("/api/entries", newEntry, {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during adding entry to server"
        );
      }

      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["entries", user?.id],
      }),
    onError: (error) => {
      console.error("Error during adding entry:", error);
      alert("Error during adding entry: " + error.message);
    },
    onSettled: () => {
      reset();
      setExpanded(false);
    },
  });

  const onSubmit = (data) => {
    addEntry({
      title: data.title.trim(),
      content: data.content.trim(),
    });
  };

  function expand() {
    setExpanded(true);
  }

  return (
    <div>
      <form className="create-entry" onSubmit={handleSubmit(onSubmit)}>
        {isExpanded && (
          <input
            name="title"
            placeholder="Title"
            disabled={isPending}
            {...register("title")}
          />
        )}

        {errors.title && (
          <span className="field-error">
            {errors.title.message}
          </span>
        )}

        <textarea
          name="content"
          onClick={expand}
          placeholder="Add new entry..."
          rows={isExpanded ? 10 : 1}
          disabled={isPending}
          {...register("content")}
        />

        {errors.content && (
          <span className="field-error">
            {errors.content.message}
          </span>
        )}
        <Zoom in={isExpanded}>
          <Fab type="submit" disabled={isPending}>
            {isPending ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              <AddIcon />
            )}
          </Fab>
        </Zoom>
      </form>
    </div>
  );
}

export default CreateArea;
