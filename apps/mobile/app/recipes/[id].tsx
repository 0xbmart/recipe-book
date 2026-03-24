import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useColors } from "../../lib/useColors";
import { api } from "../../lib/api";
import type { RecipeWithIngredients } from "@recipe-book/shared";

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();

  const [recipe, setRecipe] = useState<RecipeWithIngredients | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api.recipes
      .get(id)
      .then(setRecipe)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load recipe")
      )
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = useCallback(() => {
    if (!id) return;
    Alert.alert(
      "Delete Recipe",
      "Are you sure you want to delete this recipe? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.recipes.delete(id);
              router.back();
            } catch (err) {
              Alert.alert(
                "Error",
                err instanceof Error ? err.message : "Failed to delete recipe"
              );
            }
          },
        },
      ]
    );
  }, [id]);

  const handleOpenSource = useCallback((url: string) => {
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Could not open URL")
    );
  }, []);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        scrollContent: {
          padding: 16,
          paddingBottom: 48,
        },
        center: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        },
        errorText: {
          fontSize: 14,
          color: colors.danger,
          textAlign: "center",
          padding: 16,
        },
        title: {
          fontSize: 24,
          fontWeight: "700",
          color: colors.text,
          marginBottom: 6,
        },
        description: {
          fontSize: 15,
          color: colors.textSecondary,
          lineHeight: 22,
          marginBottom: 12,
        },
        metaBadges: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 16,
        },
        badge: {
          backgroundColor: colors.chip,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 6,
        },
        badgeText: {
          fontSize: 12,
          color: colors.textSecondary,
          textTransform: "capitalize",
        },
        tagsRow: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 16,
        },
        tag: {
          backgroundColor: colors.chip,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 12,
        },
        tagText: {
          fontSize: 12,
          color: colors.textSecondary,
        },
        recipeImage: {
          width: "100%",
          height: 220,
          borderRadius: 12,
          marginBottom: 16,
        },
        sourceLink: {
          marginBottom: 16,
        },
        sourceLinkText: {
          fontSize: 14,
          color: colors.accent,
          textDecorationLine: "underline",
        },
        sectionHeading: {
          fontSize: 18,
          fontWeight: "700",
          color: colors.text,
          marginBottom: 10,
          marginTop: 8,
        },
        ingredientRow: {
          flexDirection: "row",
          paddingVertical: 7,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        ingredientQty: {
          fontSize: 14,
          color: colors.textSecondary,
          width: 90,
        },
        ingredientName: {
          fontSize: 14,
          color: colors.text,
          flex: 1,
        },
        stepRow: {
          flexDirection: "row",
          paddingVertical: 10,
          gap: 10,
        },
        stepNumber: {
          fontSize: 14,
          fontWeight: "700",
          color: colors.accent,
          width: 28,
        },
        stepText: {
          fontSize: 14,
          color: colors.text,
          flex: 1,
          lineHeight: 21,
        },
        deleteButton: {
          marginTop: 32,
          paddingVertical: 14,
          borderRadius: 10,
          backgroundColor: colors.danger,
          alignItems: "center",
        },
        deleteButtonText: {
          fontSize: 16,
          fontWeight: "700",
          color: "#ffffff",
        },
      }),
    [colors]
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (error || !recipe) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{error ?? "Recipe not found"}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{recipe.title}</Text>
        {recipe.description ? (
          <Text style={styles.description}>{recipe.description}</Text>
        ) : null}

        {/* Metadata badges */}
        <View style={styles.metaBadges}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{recipe.mealType}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{recipe.category}</Text>
          </View>
          {recipe.prepTime ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Prep: {recipe.prepTime}</Text>
            </View>
          ) : null}
          {recipe.cookTime ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Cook: {recipe.cookTime}</Text>
            </View>
          ) : null}
          {recipe.servings ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Serves: {recipe.servings}</Text>
            </View>
          ) : null}
        </View>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {recipe.tags.map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Image */}
        {recipe.imageUrl ? (
          <Image
            source={{ uri: recipe.imageUrl }}
            style={styles.recipeImage}
            resizeMode="cover"
          />
        ) : null}

        {/* Source URL */}
        {recipe.sourceUrl ? (
          <Pressable
            style={styles.sourceLink}
            onPress={() => handleOpenSource(recipe.sourceUrl!)}
          >
            <Text style={styles.sourceLinkText} numberOfLines={1}>
              View original source
            </Text>
          </Pressable>
        ) : null}

        {/* Ingredients */}
        <Text style={styles.sectionHeading}>Ingredients</Text>
        {recipe.ingredients.map((ing, i) => (
          <View key={i} style={styles.ingredientRow}>
            <Text style={styles.ingredientQty}>
              {[ing.quantity, ing.unit].filter(Boolean).join(" ")}
            </Text>
            <Text style={styles.ingredientName}>
              {ing.name}
              {ing.preparation ? `, ${ing.preparation}` : ""}
              {ing.optional ? " (optional)" : ""}
            </Text>
          </View>
        ))}

        {/* Steps */}
        <Text style={styles.sectionHeading}>Steps</Text>
        {recipe.steps
          .sort((a, b) => a.order - b.order)
          .map((step) => (
            <View key={step.order} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{step.order}.</Text>
              <Text style={styles.stepText}>{step.instruction}</Text>
            </View>
          ))}

        {/* Delete */}
        <Pressable style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Recipe</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
