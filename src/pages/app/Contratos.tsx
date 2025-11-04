import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, Plus, Upload, Loader2, Edit3, Trash2 } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import { DocumentTemplate } from '../../types/types';

const Contratos: React.FC = () => {
  const { state } = useAppContext();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);

  const [uploadForm, setUploadForm] = useState({
    nome: '',
    descricao: '',
    pdfFile: null as File | null,
    docxFile: null as File | null
  });

  const [editForm, setEditForm] = useState({
    id: '',
    nome: '',
    descricao: '',
    pdfFile: null as File | null,
    docxFile: null as File | null,
    currentPdfPath: '',
    currentDocxPath: ''
  });

  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      console.log('[Contratos] Carregando templates...');
      setLoading(true);
      const { data, error } = await supabase
        .from('document_templates')
        .select('*')
        .eq('ativo', true)
        .order('ordem', { ascending: true });

      if (error) {
        console.error('[Contratos] Erro ao carregar templates:', error);
        throw error;
      }

      console.log('[Contratos] Templates carregados:', data?.length || 0);
      setTemplates(data || []);
    } catch (error) {
      console.error('[Contratos] Erro ao carregar templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (template: DocumentTemplate) => {
    try {
      const { data } = supabase.storage
        .from('documentos_modelos')
        .getPublicUrl(template.pdf_path);

      setPreviewUrl(data.publicUrl);
      setSelectedTemplate(template);
      setShowPreviewModal(true);
    } catch (error) {
      console.error('Erro ao visualizar documento:', error);
    }
  };

  const handleDownload = async (template: DocumentTemplate) => {
    try {
      const { data, error } = await supabase.storage
        .from('documentos_modelos')
        .download(template.docx_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = template.docx_path.split('/').pop() || 'documento.docx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao baixar documento:', error);
      alert('Erro ao baixar documento. Verifique se o arquivo existe no storage.');
    }
  };

  const handleCreateTemplate = async () => {
    if (!uploadForm.nome || !uploadForm.descricao || !uploadForm.pdfFile || !uploadForm.docxFile) {
      alert('Por favor, preencha todos os campos e selecione os arquivos.');
      return;
    }

    try {
      setUploading(true);

      const pdfFileName = `${uploadForm.nome.toLowerCase().replace(/\s+/g, '_')}.pdf`;
      const docxFileName = `${uploadForm.nome.toLowerCase().replace(/\s+/g, '_')}.docx`;

      const { error: pdfError } = await supabase.storage
        .from('documentos_modelos')
        .upload(pdfFileName, uploadForm.pdfFile, {
          upsert: true
        });

      if (pdfError) throw pdfError;

      const { error: docxError } = await supabase.storage
        .from('documentos_modelos')
        .upload(docxFileName, uploadForm.docxFile, {
          upsert: true
        });

      if (docxError) throw docxError;

      const maxOrdem = templates.length > 0 ? Math.max(...templates.map(t => t.ordem)) : 0;

      const { error: dbError } = await supabase
        .from('document_templates')
        .insert({
          nome: uploadForm.nome,
          descricao: uploadForm.descricao,
          pdf_path: pdfFileName,
          docx_path: docxFileName,
          ordem: maxOrdem + 1
        });

      if (dbError) throw dbError;

      alert('Template adicionado com sucesso!');
      setShowUploadModal(false);
      setUploadForm({ nome: '', descricao: '', pdfFile: null, docxFile: null });
      loadTemplates();
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload do template.');
    } finally {
      setUploading(false);
    }
  };

  const handleEditTemplate = (template: DocumentTemplate) => {
    setEditForm({
      id: template.id,
      nome: template.nome,
      descricao: template.descricao,
      pdfFile: null,
      docxFile: null,
      currentPdfPath: template.pdf_path,
      currentDocxPath: template.docx_path
    });
    setShowEditModal(true);
  };

  const handleUpdateTemplate = async () => {
    if (!editForm.nome || !editForm.descricao) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      setUploading(true);

      let pdfPath = editForm.currentPdfPath;
      let docxPath = editForm.currentDocxPath;

      if (editForm.pdfFile) {
        const pdfFileName = `${editForm.nome.toLowerCase().replace(/\s+/g, '_')}.pdf`;

        if (editForm.currentPdfPath) {
          await supabase.storage
            .from('documentos_modelos')
            .remove([editForm.currentPdfPath]);
        }

        const { error: pdfError } = await supabase.storage
          .from('documentos_modelos')
          .upload(pdfFileName, editForm.pdfFile, {
            upsert: true
          });

        if (pdfError) throw pdfError;
        pdfPath = pdfFileName;
      }

      if (editForm.docxFile) {
        const docxFileName = `${editForm.nome.toLowerCase().replace(/\s+/g, '_')}.docx`;

        if (editForm.currentDocxPath) {
          await supabase.storage
            .from('documentos_modelos')
            .remove([editForm.currentDocxPath]);
        }

        const { error: docxError } = await supabase.storage
          .from('documentos_modelos')
          .upload(docxFileName, editForm.docxFile, {
            upsert: true
          });

        if (docxError) throw docxError;
        docxPath = docxFileName;
      }

      const { error: dbError } = await supabase
        .from('document_templates')
        .update({
          nome: editForm.nome,
          descricao: editForm.descricao,
          pdf_path: pdfPath,
          docx_path: docxPath,
          updated_at: new Date().toISOString()
        })
        .eq('id', editForm.id);

      if (dbError) throw dbError;

      alert('Contrato atualizado com sucesso!');
      setShowEditModal(false);
      setEditForm({
        id: '',
        nome: '',
        descricao: '',
        pdfFile: null,
        docxFile: null,
        currentPdfPath: '',
        currentDocxPath: ''
      });
      loadTemplates();
    } catch (error) {
      console.error('Erro ao atualizar template:', error);
      alert('Erro ao atualizar template.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteTemplate = async (template: DocumentTemplate) => {
    const confirmed = window.confirm(
      'Tem certeza que deseja excluir este contrato? Essa ação não pode ser desfeita.'
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await supabase.storage
        .from('documentos_modelos')
        .remove([template.pdf_path, template.docx_path]);

      const { error: dbError } = await supabase
        .from('document_templates')
        .delete()
        .eq('id', template.id);

      if (dbError) throw dbError;

      alert('Contrato excluído com sucesso!');
      loadTemplates();
    } catch (error) {
      console.error('Erro ao excluir template:', error);
      alert('Erro ao excluir template.');
    } finally {
      setDeleting(false);
    }
  };

  const getFileExtension = (path: string) => {
    return path.split('.').pop()?.toUpperCase() || '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-600">📄 Modelos de Documentos</h1>
          <p className="text-gray-600">Modelos prontos para download e edição</p>
        </div>
        {state.usuario.isAdmin && (
          <Button onClick={() => setShowUploadModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Contrato
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="p-4 md:p-6 hover:shadow-lg transition-shadow rounded-2xl relative" hover>
            {state.usuario.isAdmin && (
              <button
                onClick={() => handleDeleteTemplate(template)}
                disabled={deleting}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Excluir contrato"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            <div className="flex items-start mb-4 pr-8">
              <FileText className="h-6 w-6 text-blue-600 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-xl text-blue-600 mb-2">{template.nome}</h3>
                <p className="text-sm text-gray-600 mb-2">{template.descricao}</p>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                    {getFileExtension(template.pdf_path)}
                  </span>
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                    {getFileExtension(template.docx_path)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                onClick={() => handleDownload(template)}
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" />
                Baixar
              </Button>
            </div>

            {state.usuario.isAdmin && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleEditTemplate(template)}
                className="w-full mt-2"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Editar
              </Button>
            )}
          </Card>
        ))}
      </div>

      {templates.length === 0 && (
        <Card className="p-12 text-center">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum template disponível no momento.</p>
          {state.usuario.isAdmin && (
            <Button onClick={() => setShowUploadModal(true)} className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Primeiro Template
            </Button>
          )}
        </Card>
      )}

      <Modal
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setPreviewUrl('');
          setSelectedTemplate(null);
        }}
        title={selectedTemplate?.nome || 'Visualização'}
        size="xl"
      >
        <div className="space-y-4">
          {previewUrl ? (
            <div className="w-full h-[600px] border border-gray-200 rounded-lg overflow-hidden">
              <iframe
                src={previewUrl}
                className="w-full h-full"
                title="Preview PDF"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setShowPreviewModal(false);
                setPreviewUrl('');
                setSelectedTemplate(null);
              }}
            >
              Fechar
            </Button>
            {selectedTemplate && (
              <Button onClick={() => handleDownload(selectedTemplate)}>
                <Download className="h-4 w-4 mr-2" />
                Baixar Editável (.DOCX)
              </Button>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setUploadForm({ nome: '', descricao: '', pdfFile: null, docxFile: null });
        }}
        title="Novo Contrato"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Contrato *
            </label>
            <input
              type="text"
              value={uploadForm.nome}
              onChange={(e) => setUploadForm(prev => ({ ...prev, nome: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Contrato de Prestação de Serviços"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição *
            </label>
            <textarea
              value={uploadForm.descricao}
              onChange={(e) => setUploadForm(prev => ({ ...prev, descricao: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Breve descrição do documento"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arquivo PDF (para visualização) *
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setUploadForm(prev => ({ ...prev, pdfFile: e.target.files?.[0] || null }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {uploadForm.pdfFile && (
              <p className="text-sm text-green-600 mt-1">✓ {uploadForm.pdfFile.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arquivo DOCX (para edição) *
            </label>
            <input
              type="file"
              accept=".docx,.doc"
              onChange={(e) => setUploadForm(prev => ({ ...prev, docxFile: e.target.files?.[0] || null }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {uploadForm.docxFile && (
              <p className="text-sm text-green-600 mt-1">✓ {uploadForm.docxFile.name}</p>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> Ambos os arquivos (PDF e DOCX) são necessários. O PDF será usado para visualização e o DOCX para download editável.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowUploadModal(false);
                setUploadForm({ nome: '', descricao: '', pdfFile: null, docxFile: null });
              }}
              disabled={uploading}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateTemplate} disabled={uploading}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Contrato
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditForm({
            id: '',
            nome: '',
            descricao: '',
            pdfFile: null,
            docxFile: null,
            currentPdfPath: '',
            currentDocxPath: ''
          });
        }}
        title="Editar Contrato"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Contrato *
            </label>
            <input
              type="text"
              value={editForm.nome}
              onChange={(e) => setEditForm(prev => ({ ...prev, nome: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Contrato de Prestação de Serviços"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição *
            </label>
            <textarea
              value={editForm.descricao}
              onChange={(e) => setEditForm(prev => ({ ...prev, descricao: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Breve descrição do documento"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arquivo PDF (para visualização)
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setEditForm(prev => ({ ...prev, pdfFile: e.target.files?.[0] || null }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {editForm.pdfFile ? (
              <p className="text-sm text-green-600 mt-1">✓ Novo arquivo: {editForm.pdfFile.name}</p>
            ) : (
              <p className="text-sm text-gray-500 mt-1">Arquivo atual: {editForm.currentPdfPath}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arquivo DOCX (para edição)
            </label>
            <input
              type="file"
              accept=".docx,.doc"
              onChange={(e) => setEditForm(prev => ({ ...prev, docxFile: e.target.files?.[0] || null }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {editForm.docxFile ? (
              <p className="text-sm text-green-600 mt-1">✓ Novo arquivo: {editForm.docxFile.name}</p>
            ) : (
              <p className="text-sm text-gray-500 mt-1">Arquivo atual: {editForm.currentDocxPath}</p>
            )}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800">
              <strong>Nota:</strong> Deixe os campos de arquivo em branco se não quiser substituir os arquivos existentes.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowEditModal(false);
                setEditForm({
                  id: '',
                  nome: '',
                  descricao: '',
                  pdfFile: null,
                  docxFile: null,
                  currentPdfPath: '',
                  currentDocxPath: ''
                });
              }}
              disabled={uploading}
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdateTemplate} disabled={uploading}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Salvar Alterações
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Contratos;
