import { useState, useContext } from "react";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../context/userContext";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import CircularProgress from "@mui/material/CircularProgress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { noteSchema } from "../../../shared/index.js";

function Note(props) {
  const { user } = useContext(UserContext);
  const queryClient = useQueryClient();

  const [isEdited, setIsEdited] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: props.title,
      content: props.content,
    },
  });

  const {
    mutate: onDelete,
    isPending: isDeleting,
    reset: resetDeleteError,
  } = useMutation({
    mutationFn: async (noteId) => {
      const response = await axios.delete(`/api/notes/${noteId}`, {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during deleting note from server"
        );
      }
      return noteId;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["notes", user?.id],
      }),
    onError: (error) => {
      throw new Error(error?.message || "Error during note deletion");
    },
  });

  const { mutate: onUpdate, isPending: isUpdating } = useMutation({
    mutationFn: async ({ noteId, updatedNote }) => {
      const response = await axios.put(`/api/notes/${noteId}`, updatedNote, {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during updating note on server"
        );
      }

      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notes", user?.id],
      }),
        setIsEdited(false);
    },
    onError: (error) => {
      const responseData = error.response?.data;

      if (responseData.errors) {
        Object.keys(responseData.errors).forEach((field) => {
          const serverMessage = Array.isArray(responseData.errors[field])
            ? responseData.errors[field][0]
            : responseData.errors[field];

          setError(field, {
            type: "server",
            message: serverMessage,
          });
        });
      } else {
        setError("root", {
          type: "server",
          message: responseData?.message || "Error during registration",
        });
      }
    },
  });

  const isSubmitting = isUpdating || isDeleting;

  async function handleDeleteClick() {
    if (!window.confirm("Are you sure to delete this note?")) return;
    onDelete(props.id);
  }

  function handleEditClick(e) {
    e.preventDefault();
    reset({
      title: props.title,
      content: props.content,
    });
    setIsEdited(true);
  }

  function onSubmit(data) {
    onUpdate({
      noteId: props.id,
      updatedNote: {
        title: data.title.trim(),
        content: data.content.trim(),
      },
    });
  }

  function handleCancelClick() {
    setIsEdited(false);
    reset({
      title: props.title,
      content: props.content,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="note-form">
      <div className="note">
        {isEdited ? (
          <>
            <input
              type="text"
              className="edit-title-input"
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title && (
              <span className="field-error">
                {errors.title.message}
              </span>
            )}
            <textarea
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
              className="edit-content-textarea"
              disabled={isSubmitting}
              {...register("content")}
            />
            {errors.content && (
              <span className="field-error">
                {errors.content.message}
              </span>
            )}
          </>
        ) : (
          <>
            <h1>{props.title}</h1>
            <p>{props.content}</p>
          </>
        )}

        {errors.root && (
          <div className="root-error">
            {errors.root?.message}
          </div>
        )}

        <div className="note-actions">
          {isSubmitting ? (
            <CircularProgress size={24} style={{ margin: "6px" }} />
          ) : isEdited ? (
            <>
              <button type="submit" title="Save" disabled={isSubmitting}>
                <SaveIcon />
              </button>
              <button
                type="button"
                onClick={handleCancelClick}
                title="Cancel"
                disabled={isSubmitting}
              >
                <CancelIcon />
              </button>
            </>
          ) : (
            <>
              <button onClick={handleEditClick} type="button" title="Edit">
                <EditIcon />
              </button>
              <button type="button" onClick={handleDeleteClick} title="Delete">
                <DeleteIcon />
              </button>
            </>
          )}
        </div>

        <div className="dates">
          <span>Edited: {props.updatedAt}</span>
          <br />
          <span>Added: {props.createdAt}</span>
        </div>
      </div>
    </form>
  );
}

export default Note;
