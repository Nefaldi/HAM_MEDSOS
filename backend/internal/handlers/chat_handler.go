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

type ChatHandler struct {
	chatRepo *repository.ChatRepository
}

func NewChatHandler(chatRepo *repository.ChatRepository) *ChatHandler {
	return &ChatHandler{chatRepo: chatRepo}
}

func (h *ChatHandler) ListConversation(c *gin.Context) {
	partnerID, err := strconv.Atoi(c.Param("userId"))
	if err != nil || partnerID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "userId tidak valid"})
		return
	}

	userID := middleware.GetUserID(c)
	chats, err := h.chatRepo.ListConversation(c.Request.Context(), userID, partnerID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal memuat riwayat chat"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"chats": chats})
}

func (h *ChatHandler) Send(c *gin.Context) {
	var req models.SendChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	senderID := middleware.GetUserID(c)
	if senderID == req.RecipientID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "tidak dapat mengirim pesan ke diri sendiri"})
		return
	}

	msg := strings.TrimSpace(req.Message)
	if msg == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "pesan tidak boleh kosong"})
		return
	}

	chat, err := h.chatRepo.SendMessage(c.Request.Context(), senderID, req.RecipientID, msg)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "penerima tidak ditemukan"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal mengirim pesan"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"chat": chat})
}
