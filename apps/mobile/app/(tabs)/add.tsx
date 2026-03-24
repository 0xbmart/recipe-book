import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useColors } from "../../lib/useColors";
import { api } from "../../lib/api";
import type { ParseResponse } from "@recipe-book/shared";

type InputMode = "url" | "photo" | "manual";

export default function AddRecipeScreen() {
  const colors = useColors();

  const [mode, setMode] = useState<InputMode>("url");
  const [urlInput, setUrlInput] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ParseResponse | null>(null);

  const pickImage = useCallback(async (source: "camera" | "library") => {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      quality: 0.8,
      base64: true,
    };

    let result: ImagePicker.ImagePickerResult;
    if (source === "camera") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permission needed",
          "Camera access is required to take photos."
        );
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? null);
    }
  }, []);

  const handleParse = useCallback(async () => {
    setError(null);
    setParsing(true);

    try {
      let content: string;
      let contentType: "text" | "image";

      if (mode === "url") {
        if (!urlInput.trim()) {
          setError("Please enter a URL");
          setParsing(false);
          return;
        }
        content = urlInput.trim();
        contentType = "text";
      } else if (mode === "photo") {
        if (!imageBase64) {
          setError("Please select or take a photo first");
          setParsing(false);
          return;
        }
        content = imageBase64;
        contentType = "image";
      } else {
        if (!manualInput.trim()) {
          setError("Please enter recipe text");
          setParsing(false);
          return;
        }
        content = manualInput.trim();
        contentType = "text";
      }

      const result = await api.parse.recipe({ content, contentType });
      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse recipe");
    } finally {
      setParsing(false);
    }
  }, [mode, urlInput, imageBase64, manualInput]);

  const handleSave = useCallback(async () => {
    if (!preview) return;
    setError(null);
    setSaving(true);

    try {
      const created = await api.recipes.create(preview);
      setPreview(null);
      setUrlInput("");
      setManualInput("");
      setImageUri(null);
      setImageBase64(null);
      router.push(`/recipes/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save recipe");
    } finally {
      setSaving(false);
    }
  }, [preview]);

  const handleBack = useCallback(() => {
    setPreview(null);
    setError(null);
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
          paddingBottom: 40,
        },
        modeTabs: {
          flexDirection: "row",
          gap: 8,
          marginBottom: 16,
        },
        modeTab: {
          flex: 1,
          paddingVertical: 10,
          borderRadius: 10,
          backgroundColor: colors.chip,
          alignItems: "center",
        },
        modeTabActive: {
          backgroundColor: colors.chipActive,
        },
        modeTabText: {
          fontSize: 14,
          fontWeight: "600",
          color: colors.textSecondary,
        },
        modeTabTextActive: {
          color: colors.chipActiveText,
        },
        input: {
          backgroundColor: colors.surface,
          color: colors.text,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 10,
          fontSize: 16,
          marginBottom: 12,
        },
        multilineInput: {
          minHeight: 160,
          textAlignVertical: "top",
        },
        photoButtons: {
          flexDirection: "row",
          gap: 12,
          marginBottom: 12,
        },
        photoButton: {
          flex: 1,
          paddingVertical: 14,
          borderRadius: 10,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: "center",
        },
        photoButtonText: {
          fontSize: 14,
          fontWeight: "600",
          color: colors.text,
        },
        imagePreview: {
          width: "100%",
          height: 200,
          borderRadius: 10,
          marginBottom: 12,
        },
        parseButton: {
          backgroundColor: colors.accent,
          paddingVertical: 14,
          borderRadius: 10,
          alignItems: "center",
          marginTop: 4,
        },
        parseButtonDisabled: {
          opacity: 0.5,
        },
        parseButtonText: {
          fontSize: 16,
          fontWeight: "700",
          color: colors.accentText,
        },
        errorText: {
          fontSize: 14,
          color: colors.danger,
          textAlign: "center",
          marginBottom: 12,
        },
        previewSection: {
          marginBottom: 20,
        },
        previewTitle: {
          fontSize: 22,
          fontWeight: "700",
          color: colors.text,
          marginBottom: 4,
        },
        previewDescription: {
          fontSize: 15,
          color: colors.textSecondary,
          lineHeight: 22,
          marginBottom: 12,
        },
        sectionHeading: {
          fontSize: 16,
          fontWeight: "700",
          color: colors.text,
          marginBottom: 8,
          marginTop: 12,
        },
        ingredientRow: {
          flexDirection: "row",
          paddingVertical: 6,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        ingredientQty: {
          fontSize: 14,
          color: colors.textSecondary,
          width: 80,
        },
        ingredientName: {
          fontSize: 14,
          color: colors.text,
          flex: 1,
        },
        stepRow: {
          flexDirection: "row",
          paddingVertical: 8,
          gap: 10,
        },
        stepNumber: {
          fontSize: 14,
          fontWeight: "700",
          color: colors.accent,
          width: 24,
        },
        stepText: {
          fontSize: 14,
          color: colors.text,
          flex: 1,
          lineHeight: 20,
        },
        metaBadges: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 12,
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
        actionButtons: {
          flexDirection: "row",
          gap: 12,
          marginTop: 20,
        },
        backButton: {
          flex: 1,
          paddingVertical: 14,
          borderRadius: 10,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: "center",
        },
        backButtonText: {
          fontSize: 16,
          fontWeight: "600",
          color: colors.text,
        },
        saveButton: {
          flex: 2,
          paddingVertical: 14,
          borderRadius: 10,
          backgroundColor: colors.accent,
          alignItems: "center",
        },
        saveButtonText: {
          fontSize: 16,
          fontWeight: "700",
          color: colors.accentText,
        },
      }),
    [colors]
  );

  // ── Preview mode ──
  if (preview) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>{preview.title}</Text>
            {preview.description ? (
              <Text style={styles.previewDescription}>
                {preview.description}
              </Text>
            ) : null}

            <View style={styles.metaBadges}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{preview.mealType}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{preview.category}</Text>
              </View>
              {preview.prepTime ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    Prep: {preview.prepTime}
                  </Text>
                </View>
              ) : null}
              {preview.cookTime ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    Cook: {preview.cookTime}
                  </Text>
                </View>
              ) : null}
              {preview.servings ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    Serves: {preview.servings}
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.sectionHeading}>Ingredients</Text>
            {preview.ingredients.map((ing, i) => (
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

            <Text style={styles.sectionHeading}>Steps</Text>
            {preview.steps
              .sort((a, b) => a.order - b.order)
              .map((step) => (
                <View key={step.order} style={styles.stepRow}>
                  <Text style={styles.stepNumber}>{step.order}.</Text>
                  <Text style={styles.stepText}>{step.instruction}</Text>
                </View>
              ))}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.actionButtons}>
            <Pressable style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
            <Pressable
              style={[styles.saveButton, saving && styles.parseButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.accentText} />
              ) : (
                <Text style={styles.saveButtonText}>Save Recipe</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── Input mode ──
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.modeTabs}>
          {(["url", "photo", "manual"] as const).map((m) => (
            <Pressable
              key={m}
              style={[styles.modeTab, mode === m && styles.modeTabActive]}
              onPress={() => setMode(m)}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === m && styles.modeTabTextActive,
                ]}
              >
                {m === "url" ? "URL" : m === "photo" ? "Photo" : "Manual"}
              </Text>
            </Pressable>
          ))}
        </View>

        {mode === "url" && (
          <TextInput
            style={styles.input}
            placeholder="Paste a recipe URL..."
            placeholderTextColor={colors.textTertiary}
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="done"
          />
        )}

        {mode === "photo" && (
          <>
            <View style={styles.photoButtons}>
              <Pressable
                style={styles.photoButton}
                onPress={() => pickImage("camera")}
              >
                <Text style={styles.photoButtonText}>Take Photo</Text>
              </Pressable>
              <Pressable
                style={styles.photoButton}
                onPress={() => pickImage("library")}
              >
                <Text style={styles.photoButtonText}>Choose from Library</Text>
              </Pressable>
            </View>
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            ) : null}
          </>
        )}

        {mode === "manual" && (
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="Type or paste recipe text..."
            placeholderTextColor={colors.textTertiary}
            value={manualInput}
            onChangeText={setManualInput}
            multiline
          />
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Pressable
          style={[styles.parseButton, parsing && styles.parseButtonDisabled]}
          onPress={handleParse}
          disabled={parsing}
        >
          {parsing ? (
            <ActivityIndicator color={colors.accentText} />
          ) : (
            <Text style={styles.parseButtonText}>Parse Recipe</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
