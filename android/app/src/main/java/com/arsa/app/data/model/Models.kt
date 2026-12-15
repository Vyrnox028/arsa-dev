package com.arsa.app.data.model

data class User(
    val uid: String = "",
    val username: String = "",
    val displayName: String = "",
    val email: String = "",
    val bio: String = "",
    val avatarUrl: String = "",
    val isExpert: Boolean = false,
    val expertSpecialty: String? = null,
    val expertRating: Double = 0.0,
    val followersCount: Int = 0,
    val followingCount: Int = 0,
    val postsCount: Int = 0,
    val role: String = "user",
    val createdAt: String = ""
)

data class Post(
    val id: String = "",
    val authorId: String = "",
    val authorUsername: String = "",
    val authorAvatar: String = "",
    val authorIsExpert: Boolean = false,
    val title: String = "",
    val description: String = "",
    val category: String = "Digital Art",
    val tags: List<String> = emptyList(),
    val imageUrl: String = "",
    val likesCount: Int = 0,
    val commentsCount: Int = 0,
    val isFeedbackRequested: Boolean = false,
    val feedbackAspects: List<String> = emptyList(),
    val isExpertReviewed: Boolean = false,
    val avgExpertRating: Double? = null,
    val createdAt: String = ""
)

data class ArtBook(
    val id: String = "",
    val authorId: String = "",
    val authorUsername: String = "",
    val authorAvatar: String = "",
    val title: String = "",
    val description: String = "",
    val coverUrl: String = "",
    val category: String = "Calligraphy",
    val pagesCount: Int = 0,
    val likesCount: Int = 0,
    val pages: List<BookPage> = emptyList(),
    val createdAt: String = ""
)

data class BookPage(
    val id: String = "",
    val bookId: String = "",
    val pageIndex: Int = 0,
    val imageUrl: String = "",
    val title: String? = null,
    val caption: String? = null
)

data class Comment(
    val id: String = "",
    val targetId: String = "",
    val authorId: String = "",
    val authorUsername: String = "",
    val authorAvatar: String = "",
    val content: String = "",
    val likesCount: Int = 0,
    val createdAt: String = ""
)

data class ExpertReview(
    val id: String = "",
    val postId: String = "",
    val expertId: String = "",
    val expertName: String = "",
    val rating: Double = 5.0,
    val strengths: List<String> = emptyList(),
    val weaknesses: List<String> = emptyList(),
    val suggestions: List<String> = emptyList(),
    val overallFeedback: String = "",
    val createdAt: String = ""
)
