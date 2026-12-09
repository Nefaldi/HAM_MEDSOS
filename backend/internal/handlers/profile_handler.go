package handlers

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"medsos-backend/internal/middleware"
	"medsos-backend/internal/models"
	"medsos-backend/internal/repository"
)

type ProfileHandler struct {
	userRepo *repository.UserRepository
}

func NewProfileHandler(userRepo *repository.UserRepository) *ProfileHandler {
	return &ProfileHandler{userRepo: userRepo}
}

func (h *ProfileHandler) GetByUsername(c *gin.Context) {
	username := strings.TrimSpace(c.Param("username"))
	profile, err := h.userRepo.GetProfileByUsername(c.Request.Context(), username)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "profil tidak ditemukan"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat profil"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"profile": profile})
}

func (h *ProfileHandler) UpdateMe(c *gin.Context) {
	var req models.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Birthday != nil && *req.Birthday != "" {
		if _, err := time.Parse(time.DateOnly, *req.Birthday); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "format birthday harus YYYY-MM-DD"})
			return
		}
	}

	userID := middleware.GetUserID(c)
	if err := h.userRepo.UpdateProfile(c.Request.Context(), userID, req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memperbarui profil"})
		return
	}

	profile, err := h.userRepo.GetProfileByID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat profil terbaru"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"user": profile})
}

func (h *ProfileHandler) ListUsers(c *gin.Context) {
	userID := middleware.GetUserID(c)
	users, err := h.userRepo.ListOtherUsers(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat daftar pengguna"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"users": users})
}
