import { useState, useContext } from "react";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserContext } from "../context/userContext.jsx";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import CircularProgress from "@mui/material/CircularProgress";
//import ReviewsIcon from '@mui/icons-material/Reviews';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";
import PsychologyIcon from "@mui/icons-material/Psychology";
import AssistantIcon from "@mui/icons-material/Assistant";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";

import ChatIcon from "@mui/icons-material/Chat";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { entrySchema } from "../../../shared/index.js";

function Entry(props) {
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
    resolver: zodResolver(entrySchema),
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
    mutationFn: async (entryId) => {
      const response = await axios.delete(`/api/entries/${entryId}`, {
        withCredentials: true,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during deleting entry from server"
        );
      }
      return entryId;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["entries", user?.id],
      }),
    onError: (error) => {
      throw new Error(error?.message || "Error during entry deletion");
    },
  });

  const { mutate: onUpdate, isPending: isUpdating } = useMutation({
    mutationFn: async ({ entryId, updatedEntry }) => {
      const response = await axios.put(
        `/api/entries/${entryId}`,
        updatedEntry,
        {
          withCredentials: true,
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Error during updating entry on server"
        );
      }

      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["entries", user?.id],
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
    if (!window.confirm("Are you sure to delete this entry?")) return;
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
      entryId: props.id,
      updatedEntry: {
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
    <form onSubmit={handleSubmit(onSubmit)} className="entry-form">
      <div className="entry">
        {isEdited ? (
          <>
            <input
              type="text"
              className="edit-title-input"
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title && (
              <span className="field-error">{errors.title.message}</span>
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
              <span className="field-error">{errors.content.message}</span>
            )}
          </>
        ) : (
          <>
            <span className="entry-date">
              {" "}
              Added:{" "}
              {new Intl.DateTimeFormat("en-EN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(props.createdAt))}
            </span>
            <h1>{props.title}</h1>
            <p>{props.content}</p>
            <div className="ChatBotContainer">
              <div className="ChatBotHeader">
                <SmartToyIcon fontSize="large" />
                {/* <PsychologyIcon fontSize="large"/> */}
                {/* <AssistantIcon fontSize="large"/> */}
                <h2>AI Couch for your daily entries</h2>
                <button>
                  <ExpandMoreIcon />
                </button>
              </div>
              <div className="ChatBotBody">
                <p className="ChatMessage">
                  <SmartToyIcon fontSize="medium" />
                  {/* <PsychologyIcon fontSize="medium"/> */}
                  {/* <AssistantIcon fontSize="medium"/> */}
                  Hello I am your AI couch, I can help you with your problems.
                  Please tell me what is bothering you. I can help with all your
                  issues.
                </p>
                <div className="UserBody">
                  <p className="UserMessage">
                    <PersonIcon fontSize="medium" />
                    Hello AI couch, let's start with my latest diary entry. Can
                    you analyze it and show me the most important problems?
                  </p>
                </div>
              </div>
              <div className="ChatBotFooter">
                <div className="ChatBotFooterInput">
                  <input
                    className="MessageInput"
                    type="text"
                    placeholder="Say something ..."
                    required
                  />
                  <button>
                    <ArrowUpwardIcon />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {errors.root && (
          <div className="root-error">{errors.root?.message}</div>
        )}

        <div className="entry-actions">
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
              <button>
                {/* onClick={handleEditClick} type="button" title="Edit" */}
                <ChatIcon />
              </button>
              <button onClick={handleEditClick} type="button" title="Edit">
                <EditIcon />
              </button>
              <button type="button" onClick={handleDeleteClick} title="Delete">
                <DeleteIcon />
              </button>
            </>
          )}
        </div>

        <div className="dates, entry-date">
          <span>
            Updated:{" "}
            {new Intl.DateTimeFormat("en-EN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(props.updatedAt))}
          </span>
        </div>
      </div>
    </form>
  );
}

export default Entry;
