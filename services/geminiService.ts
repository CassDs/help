import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { StudyModule } from "../types";

// Ensure API Key is available
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Answers general academic questions.
 * Uses a faster model for chat-like interactions.
 */
export const askAcademicQuestion = async (
  question: string,
  subject?: string
): Promise<string> => {
  if (!apiKey) return "Erro: Chave de API não configurada.";

  const context = subject ? `O aluno está estudando ${subject}.` : '';
  const prompt = `
    ${context}
    Você é o 'Help', um tutor acadêmico inteligente (similar a um professor universitário prestativo).
    Responda à seguinte pergunta de forma didática, clara e estruturada.
    Use formatação Markdown para deixar a resposta legível (negrito para termos chave, listas, etc).
    
    Pergunta: ${question}
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Desculpe, não consegui formular uma resposta.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Ocorreu um erro ao tentar responder sua pergunta. Tente novamente.";
  }
};

/**
 * Helps generate content for specific TCC sections.
 * Uses a reasoning-capable model for better academic writing.
 */
export const generateTCCContent = async (
  theme: string,
  sectionTitle: string,
  userInstructions: string,
  currentContent: string
): Promise<string> => {
  if (!apiKey) return "Erro: Chave de API não configurada.";

  const prompt = `
    Você é um orientador de TCC especialista.
    Tema do TCC: "${theme}"
    Seção Atual: "${sectionTitle}"
    
    Conteúdo já escrito nesta seção (se houver):
    "${currentContent}"

    Instruções do aluno para expandir/melhorar esta seção:
    "${userInstructions}"

    Tarefa: Escreva ou reescreva o conteúdo para esta seção específica do TCC.
    Mantenha um tom acadêmico, formal e objetivo (normas ABNT).
    Não use introduções como "Aqui está o texto", apenas entregue o texto acadêmico pronto para ser colado no documento.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro for better reasoning/writing
      contents: prompt,
    });
    return response.text || "Não foi possível gerar o conteúdo.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao gerar conteúdo do TCC.";
  }
};

/**
 * Suggests an outline for a TCC based on a theme.
 */
export const suggestTCCOutline = async (theme: string): Promise<string> => {
  if (!apiKey) return "Erro: Chave de API não configurada.";

  const prompt = `
    Tema do TCC: "${theme}"
    Crie uma estrutura de tópicos (sumário) sugerido para este tema.
    Retorne apenas a lista de tópicos numerados.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "";
  } catch (error) {
    console.error(error);
    return "Erro ao sugerir sumário.";
  }
};

/**
 * Generates 10 study modules based on level and subject.
 */
export const generateStudyModules = async (level: string, subject: string): Promise<StudyModule[]> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `
    Aja como um coordenador pedagógico.
    Crie um plano de estudos com EXATAMENTE 10 módulos sequenciais e progressivos.
    Nível de ensino: ${level}
    Matéria/Disciplina: ${subject}
    
    Para cada módulo, forneça um título curto e uma breve descrição do que será aprendido.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              number: { type: Type.INTEGER },
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["number", "title", "description"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Map to ensure shape and default status
      return data.map((item: any) => ({
        number: item.number,
        title: item.title,
        description: item.description,
        status: item.number === 1 ? 'active' : 'locked'
      }));
    }
    return [];
  } catch (error) {
    console.error("Error generating modules:", error);
    return [];
  }
};

/**
 * Conducts a lesson as a teacher for a specific module.
 */
export const conductLesson = async (
  level: string,
  subject: string,
  moduleTitle: string,
  message: string,
  history: string
): Promise<string> => {
  if (!apiKey) return "Erro de conexão.";

  const prompt = `
    Você é um professor excelente, paciente e didático.
    Contexto: Dando aula para um aluno do nível: ${level}.
    Matéria: ${subject}.
    Módulo Atual: ${moduleTitle}.
    
    Histórico da conversa:
    ${history}

    Última mensagem do aluno: "${message}"

    Objetivo: Ensine o conteúdo deste módulo. Explique conceitos, dê exemplos, faça perguntas para verificar o entendimento.
    Seja interativo. Não dê uma palestra longa de uma vez só. Vá aos poucos.
    Use Markdown para formatar.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Sem resposta.";
  } catch (error) {
    console.error(error);
    return "Erro ao processar a aula.";
  }
};