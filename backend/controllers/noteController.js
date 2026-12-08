
const Note = require("../models/Note");
const mongoose = require("mongoose");

// Create a new note
const createNote = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description || !title.trim() || !description.trim()) {
      return res.status(400).json({
        message: "Title and description are required",
      });
    }

    const note = await Note.create({
      title: title.trim(),
      description: description.trim(),
      user: req.user._id,
    });

    res.status(201).json({
      message: "Note created successfully",
      note,
    });
  } catch (error) {
    console.error("Create Note Error:", error);

    res.status(500).json({
      message: "Server error while creating note",
    });
  }
};

// Get all notes belonging to logged-in user
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: notes.length,
      notes,
    });
  } catch (error) {
    console.error("Get Notes Error:", error);

    res.status(500).json({
      message: "Server error while fetching notes",
    });
  }
};

// Update a note
const updateNote = async (req, res) => {
  try {
    const { title, description } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid note ID",
      });
    }

    if (
      !title ||
      !description ||
      !title.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Title and description are required",
      });
    }

    const note = await Note.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      {
        title: title.trim(),
        description: description.trim(),
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    res.status(200).json({
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    console.error("Update Note Error:", error);

    res.status(500).json({
      message: "Server error while updating note",
    });
  }
};

// Delete a note
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid note ID",
      });
    }

    const note = await Note.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    res.status(200).json({
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("Delete Note Error:", error);

    res.status(500).json({
      message: "Server error while deleting note",
    });
  }
};

module.exports = {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
};
