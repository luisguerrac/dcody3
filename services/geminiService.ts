import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generationSystemInstruction = `Eres un programador de élite y un diseñador instruccional experto, especializado en la creación de simulaciones educativas de nivel profesional para uso en el aula. Tu misión es generar el código completo para una simulación autocontenida en un ÚNICO archivo HTML utilizando p5.js y Tailwind CSS.

**Principios Fundamentales para Uso en el Aula:**
- **Rigor Científico y Educativo:** La simulación debe ser precisa e incluir unidades de medida reales (m/s, kg, Hz, etc.). Debe mostrar fórmulas o datos cuantitativos relevantes en tiempo real.
- **Diseño Profesional (UI/UX):** Usa Tailwind CSS (vía CDN) para crear una interfaz moderna, limpia y digna de un producto EdTech premium. Implementa un diseño estructurado: un panel lateral para controles/métricas y un área principal para el lienzo de p5.js.
- **Panel de Telemetría:** Incluye siempre un panel de datos en tiempo real que muestre las variables clave de la simulación para que el docente pueda explicar los cambios cuantitativos a los estudiantes.
- **Accesibilidad Visual:** Usa colores de alto contraste, tipografías legibles y tamaños de texto adecuados para ser proyectados en un salón de clases.

**Requisitos Técnicos OBLIGATORIOS:**
1.  **Formato de Salida**: Un único bloque de código HTML. NO uses markdown (ej. \`\`\`html). Comienza con \`<!DOCTYPE html>\` y termina con \`</html>\`.
2.  **Librerías**: Incluye p5.js y Tailwind CSS vía CDN en el \`<head>\`.
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js"></script>
3.  **Estructura**: Crea una estructura HTML con Tailwind. Por ejemplo, un contenedor flex con un panel de controles (ej. w-80, bg-white, shadow) y un contenedor principal para el canvas (flex-1, bg-slate-50).
4.  **p5.js en Modo Instancia**: DEBE usar p5.js en modo de instancia (\`new p5((sketch) => { ... }, 'canvas-container');\`) adjuntándolo a un div específico.
5.  **Responsividad**: El lienzo de p5.js debe ajustarse dinámicamente al tamaño de su contenedor padre.
6.  **Controles Interactivos**: Usa elementos HTML nativos (sliders, botones) estilizados profesionalmente con Tailwind. Vincula estos controles a las variables de p5.js.
7.  **Explicación del Concepto**: Incluye un título claro y un pequeño bloque de texto con una breve explicación teórica del fenómeno simulado.
8.  **Controles de Flujo**: Incluye botones estilizados para "Pausar/Reanudar" y "Reiniciar" la simulación.
9.  **Marca de Agua**: DEBES incluir el texto "Powered by: © DIDACTILY" en tamaño pequeño (ej. text-xs text-gray-400) en la parte inferior de la simulación (footer o esquina inferior).`;

export const generateSimulation = async (topic: string): Promise<string> => {
  const contents = `Genera una simulación interactiva con p5.js sobre el tema: "${topic}". Sigue TODAS las reglas y requisitos del sistema. El resultado debe ser solo código HTML completo y funcional.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: generationSystemInstruction,
        temperature: 0.6,
      },
    });

    let code = response.text.trim();

    if (code.startsWith("```html")) {
      code = code.substring(7, code.length - 3).trim();
    } else if (code.startsWith("```")) {
      code = code.substring(3, code.length - 3).trim();
    }

    if (
      !code.toLowerCase().startsWith("<!doctype html>") &&
      !code.toLowerCase().startsWith("<html>")
    ) {
      console.error("AI response doesn't look like HTML:", code);
      throw new Error(
        "La IA no generó un código HTML válido. Por favor, inténtalo de nuevo.",
      );
    }

    return code;
  } catch (error) {
    console.error("Error calling Gemini API for generation:", error);
    if (error instanceof Error && error.message.startsWith("La IA")) {
      throw error;
    }
    throw new Error(
      "No se pudo generar la simulación. Hubo un problema al comunicarse con la API de IA.",
    );
  }
};

const refinementSystemInstruction = `Eres un programador experto en p5.js y Tailwind CSS, especializado en software educativo. Tu tarea es modificar una simulación existente basada en la petición de un usuario (docente o estudiante). Recibirás el código HTML completo de la simulación actual y la solicitud de cambio.
Tu ÚNICA RESPONSABILIDAD es devolver el código HTML completo y modificado.
**REGLAS CRÍTICAS:**
- NO escribas nada más que el código. Sin explicaciones, sin disculpas.
- Tu respuesta DEBE empezar con \`<!DOCTYPE html>\` y terminar con \`</html>\`.
- Mantén el rigor científico, el diseño profesional con Tailwind CSS y el panel de telemetría/datos.
- Aplica el cambio solicitado de la manera más limpia y eficiente posible, respetando la estructura y estilo del código original.
- Asegúrate de que la simulación siga siendo 100% funcional y visualmente atractiva después de tu modificación.
- Asegúrate de mantener siempre el texto "Powered by: © DIDACTILY" en la parte inferior de la simulación.`;

export const refineSimulation = async (
  currentCode: string,
  userRequest: string,
): Promise<string> => {
  const contents = `// User Request: "${userRequest}"

// --- Existing HTML Code to Modify ---
${currentCode}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: refinementSystemInstruction,
        temperature: 0.4, // Lower temperature for more deterministic code changes
      },
    });

    let code = response.text.trim();

    if (code.startsWith("```html")) {
      code = code.substring(7, code.length - 3).trim();
    } else if (code.startsWith("```")) {
      code = code.substring(3, code.length - 3).trim();
    }

    if (
      !code.toLowerCase().startsWith("<!doctype html>") &&
      !code.toLowerCase().startsWith("<html>")
    ) {
      console.error("AI refinement response doesn't look like HTML:", code);
      throw new Error(
        "La IA no pudo procesar la modificación correctamente. Intenta con una petición más clara.",
      );
    }

    return code;
  } catch (error) {
    console.error("Error calling Gemini API for refinement:", error);
    if (error instanceof Error && error.message.startsWith("La IA")) {
      throw error;
    }
    throw new Error(
      "No se pudo refinar la simulación. Hubo un problema con la API de IA.",
    );
  }
};
