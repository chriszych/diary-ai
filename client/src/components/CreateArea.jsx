import React, { useState, useContext } from "react";
import AddIcon from "@mui/icons-material/Add";
import { Fab, Zoom, CircularProgress } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../context/userContext";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { noteSchema } from "../../../shared/index.js";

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
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  const { mutate: addNote, isPending } = useMutation({
    mutationFn: async (newNote) => {
      const response = await axios.post("/api/notes", newNote, {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during adding note to server"
        );
      }

      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["notes", user?.id],
      }),
    onError: (error) => {
      console.error("Error during adding note:", error);
      alert("Error during adding note: " + error.message);
    },
    onSettled: () => {
      reset();
      setExpanded(false);
    },
  });

  const onSubmit = (data) => {
    addNote({
      title: data.title.trim(),
      content: data.content.trim(),
    });
  };

  function expand() {
    setExpanded(true);
  }

  return (
    <div>
      <form className="create-note" onSubmit={handleSubmit(onSubmit)}>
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
          placeholder="Take a note..."
          rows={isExpanded ? 3 : 1}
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
