package handlers

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"medsos-backend/internal/middleware"
	"medsos-backend/internal/models"
	"medsos-backend/internal/repository"
)

type PostHandler struct {
	postRepo *repository.PostRepository
}

func NewPostHandler(postRepo *repository.PostRepository) *PostHandler {
	return &PostHandler{postRepo: postRepo}
}

func (h *PostHandler) ListFeed(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))
	if limit <= 0 || limit > 50 {
		limit = 20
	}
	if offset < 0 {
		offset = 0
	}

	currentUserID := middleware.GetUserID(c)
	posts, err := h.postRepo.ListFeed(c.Request.Context(), currentUserID, limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat postingan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"posts": posts})
}

func (h *PostHandler) Create(c *gin.Context) {
	var req models.CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	desc := strings.TrimSpace(req.Description)
	if desc == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "deskripsi postingan tidak boleh kosong"})
		return
	}

	userID := middleware.GetUserID(c)
	post, err := h.postRepo.Create(c.Request.Context(), userID, desc, req.MediaURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal membuat postingan"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"post": post})
}

func (h *PostHandler) Delete(c *gin.Context) {
	postID, err := strconv.Atoi(c.Param("id"))
	if err != nil || postID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id postingan tidak valid"})
		return
	}

	userID := middleware.GetUserID(c)
	if err := h.postRepo.SoftDelete(c.Request.Context(), postID, userID); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "postingan tidak ditemukan atau bukan milik Anda"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal menghapus postingan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "postingan berhasil dihapus"})
}

func (h *PostHandler) ToggleLike(c *gin.Context) {
	postID, err := strconv.Atoi(c.Param("id"))
	if err != nil || postID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id postingan tidak valid"})
		return
	}

	userID := middleware.GetUserID(c)
	liked, likeCount, err := h.postRepo.ToggleLike(c.Request.Context(), userID, postID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "postingan tidak ditemukan"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memperbarui like"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"liked":      liked,
		"like_count": likeCount,
	})
}

func (h *PostHandler) ListComments(c *gin.Context) {
	postID, err := strconv.Atoi(c.Param("id"))
	if err != nil || postID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id postingan tidak valid"})
		return
	}

	comments, err := h.postRepo.ListComments(c.Request.Context(), postID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat komentar"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"comments": comments})
}

func (h *PostHandler) CreateComment(c *gin.Context) {
	postID, err := strconv.Atoi(c.Param("id"))
	if err != nil || postID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id postingan tidak valid"})
		return
	}

	var req models.CreateCommentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	text := strings.TrimSpace(req.Comment)
	if text == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "komentar tidak boleh kosong"})
		return
	}

	userID := middleware.GetUserID(c)
	comment, err := h.postRepo.CreateComment(c.Request.Context(), userID, postID, text)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "postingan tidak ditemukan"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal menambahkan komentar"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"comment": comment})
}
