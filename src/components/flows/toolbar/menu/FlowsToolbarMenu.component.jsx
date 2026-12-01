import React from "react";
import { Menu, MenuItem, ListItemText, Divider } from "@mui/material";
import { useSommaticLabels } from "../../../../i18n/SommaticLocale.context.jsx";

function FlowsToolbarMenuComponent({
  anchorEl,
  open,
  onClose,
  onDuplicate,
  onDownload,
  onRename,
  onImportFile,
  onPushGit,
  onSettings,
  onArchive,
}) {
  // Hooks
  const { labels } = useSommaticLabels("flows");
  const copy = labels.toolbarMenu;

  // Models
  // ...

  // UI states
  // ...

  // Configs

  // Component Functions

  const handleAction = (callback) => {
    if (callback) callback();
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      sx={{
        "& .MuiPaper-root": {
          backgroundColor: "#171717",
          color: "#E0E0E0",
          minWidth: "220px",
          border: "1px solid #444",
          borderRadius: "4px",
          marginTop: "8px",
        },
        "& .MuiMenuItem-root": {
          fontSize: "0.5rem",
          padding: "3px 16px",
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.08)",
          },
        },
      }}
    >
      <MenuItem onClick={() => handleAction(onDuplicate)}>
        <ListItemText>{copy.duplicate}</ListItemText>
      </MenuItem>

      <MenuItem onClick={() => handleAction(onDownload)}>
        <ListItemText>{copy.download}</ListItemText>
      </MenuItem>

      <MenuItem onClick={() => handleAction(onRename)}>
        <ListItemText>{copy.rename}</ListItemText>
      </MenuItem>

      <MenuItem onClick={() => handleAction(onImportFile)}>
        <ListItemText>{copy.importFile}</ListItemText>
      </MenuItem>

      <MenuItem onClick={() => handleAction(onPushGit)} disabled>
        <ListItemText sx={{ color: "#777" }}>{copy.pushGit}</ListItemText>
      </MenuItem>

      <MenuItem onClick={() => handleAction(onSettings)}>
        <ListItemText>{copy.settings}</ListItemText>
      </MenuItem>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

      <MenuItem onClick={() => handleAction(onArchive)}>
        <ListItemText sx={{ color: "#FF6F5C" }}>{copy.archive}</ListItemText>
      </MenuItem>
    </Menu>
  );
}

export default FlowsToolbarMenuComponent;
