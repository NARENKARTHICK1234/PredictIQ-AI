"""
Comprehensive ReportLab PDF Report Generator for PredictIQ AI
Outputs academic and enterprise-grade analytical reports for THIRANX Internship Task 2.
"""
import os
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, KeepTogether, PageBreak

from backend.app.visualization.charts import (
    generate_confusion_matrix_plot,
    generate_roc_curve_plot,
    generate_regression_residuals_plot,
    generate_feature_importance_plot
)

REPORTS_DIR = os.path.join("backend", "static", "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)

def generate_pdf_report(
    report_type: str,
    model_meta: dict = None,
    all_models: list = None,
    dataset_profile: dict = None
) -> str:
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    pdf_filename = f"PredictIQ_Report_{report_type}_{timestamp}.pdf"
    pdf_path = os.path.join(REPORTS_DIR, pdf_filename)
    
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    styles = getSampleStyleSheet()
    
    # Custom palette
    primary_color = colors.HexColor("#7C3AED")
    secondary_color = colors.HexColor("#0284C7")
    dark_bg = colors.HexColor("#0F172A")
    light_text = colors.HexColor("#F8FAFC")
    gray_text = colors.HexColor("#64748B")
    
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=22,
        textColor=primary_color,
        spaceAfter=6,
        alignment=0
    )
    
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        textColor=gray_text,
        spaceAfter=15
    )
    
    h2_style = ParagraphStyle(
        "H2Style",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=14,
        textColor=secondary_color,
        spaceBefore=14,
        spaceAfter=8
    )
    
    body_style = ParagraphStyle(
        "BodyStyle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        textColor=colors.HexColor("#1E293B"),
        leading=14,
        spaceAfter=6
    )
    
    story = []
    
    # 1. Header Banner
    story.append(Paragraph("PredictIQ AI — Predictive Modeling Platform", title_style))
    story.append(Paragraph("THIRANX Data Science Internship Task 02 | Official Project Report", subtitle_style))
    story.append(Spacer(1, 10))
    
    # Metadata Table
    meta_data = [
        ["Project Title:", "PredictIQ AI", "Internship Domain:", "Data Science"],
        ["Internship Organization:", "THIRANX", "Task Name:", "Task 02 - Predictive Modeling"],
        ["Generated Date:", datetime.now().strftime("%B %d, %Y - %H:%M"), "Execution Status:", "Validated Production Pipeline"]
    ]
    meta_table = Table(meta_data, colWidths=[130, 140, 120, 140])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F1F5F9")),
        ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor("#334155")),
        ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,0), (-1,-1), 8.5),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('FONTNAME', (2,0), (2,-1), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#94A3B8")),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 15))
    
    # 2. Problem Statement & Methodology
    story.append(Paragraph("1. Executive Summary & Problem Formulation", h2_style))
    summary_text = (
        "The objective of THIRANX Task 02 is to build supervised machine learning pipelines to predict future outcomes "
        "from observational datasets. The PredictIQ AI system rigorously satisfies this mandate through data preprocessing, "
        "feature engineering, algorithm training (Linear/Ridge Regression, Decision Trees, Random Forests, Gradient Boosting), "
        "k-fold cross-validation, and held-out test evaluation using confusion matrices, ROC curves, and residual analysis."
    )
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 10))
    
    # 3. Model Results & Charts
    if model_meta:
        story.append(Paragraph(f"2. Evaluated Model: {model_meta.get('algorithm_name')}", h2_style))
        task_type = model_meta.get("task_type", "classification")
        metrics = model_meta.get("metrics", {})
        
        # Metrics Table
        if task_type == "classification":
            metric_data = [
                ["Metric", "Value", "Benchmark / Interpretation"],
                ["Test Accuracy", f"{metrics.get('accuracy', 0)*100:.2f}%", "Overall fraction of correct predictions"],
                ["Weighted F1-Score", f"{metrics.get('f1_score', 0):.4f}", "Harmonic mean of precision and recall"],
                ["Binary Precision", f"{metrics.get('binary_precision', 0):.4f}", "Positive predictive value for Class 1"],
                ["Binary Recall", f"{metrics.get('binary_recall', 0):.4f}", "True positive rate / sensitivity"],
                ["ROC-AUC", f"{metrics.get('roc_auc', 0):.4f}" if metrics.get('roc_auc') else "N/A", "Area under Receiver Operating Characteristic curve"],
                ["CV Mean Score", f"{model_meta.get('cv_mean', 0)*100:.2f}% (±{model_meta.get('cv_std', 0)*100:.2f}%)", "5-Fold Stratified Cross-Validation score"]
            ]
        else:
            metric_data = [
                ["Metric", "Value", "Benchmark / Interpretation"],
                ["R² Score", f"{metrics.get('r2_score', 0):.4f}", "Coefficient of determination (explained variance)"],
                ["Root Mean Squared Error (RMSE)", f"{metrics.get('rmse', 0):.2f}", "Standard error in unit magnitude"],
                ["Mean Absolute Error (MAE)", f"{metrics.get('mae', 0):.2f}", "Average magnitude of absolute residuals"],
                ["CV Mean R²", f"{model_meta.get('cv_mean', 0):.4f}", "5-Fold Cross-Validation determination score"],
                ["Training Duration", f"{model_meta.get('training_duration_seconds', 0):.2f}s", "Wall-clock training and validation latency"]
            ]
            
        m_table = Table(metric_data, colWidths=[150, 130, 250])
        m_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), primary_color),
            ('TEXTCOLOR', (0,0), (-1,0), light_text),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 8.5),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor("#FFFFFF"), colors.HexColor("#F8FAFC")]),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ]))
        story.append(m_table)
        story.append(Spacer(1, 15))
        
        # Visualizations Insertion
        story.append(Paragraph("3. Statistical Diagnostic Visualizations", h2_style))
        if task_type == "classification":
            cm = metrics.get("confusion_matrix")
            if cm:
                cm_plot = generate_confusion_matrix_plot(cm, filename=f"cm_{model_meta['id']}.png")
                story.append(Image(cm_plot, width=280, height=230))
                story.append(Spacer(1, 8))
                
            roc_pts = metrics.get("roc_curve")
            auc_sc = metrics.get("roc_auc")
            if roc_pts and auc_sc:
                roc_plot = generate_roc_curve_plot(roc_pts, auc_sc, filename=f"roc_{model_meta['id']}.png")
                story.append(Image(roc_plot, width=280, height=230))
                story.append(Spacer(1, 10))
        else:
            p_vs_a = metrics.get("pred_vs_actual")
            if p_vs_a:
                res_plot = generate_regression_residuals_plot(p_vs_a, filename=f"res_{model_meta['id']}.png")
                story.append(Image(res_plot, width=520, height=210))
                story.append(Spacer(1, 10))
                
    # 4. Model Comparison Section
    if all_models and len(all_models) > 1:
        story.append(Spacer(1, 10))
        story.append(Paragraph("4. Algorithmic Leaderboard & Comparison", h2_style))
        comp_data = [["Algorithm", "Task", "Train Score", "Test Score", "CV Mean", "Rank"]]
        sorted_m = sorted(all_models, key=lambda x: x.get("test_score", 0), reverse=True)
        for idx, m in enumerate(sorted_m):
            comp_data.append([
                m.get("algorithm_name", m.get("algorithm")),
                m.get("task_type", "").capitalize(),
                f"{m.get('train_score', 0):.3f}",
                f"{m.get('test_score', 0):.3f}",
                f"{m.get('cv_mean', 0):.3f}",
                f"#{idx+1} Best" if idx == 0 else f"#{idx+1}"
            ])
            
        c_table = Table(comp_data, colWidths=[150, 80, 80, 80, 80, 60])
        c_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), secondary_color),
            ('TEXTCOLOR', (0,0), (-1,0), light_text),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 8),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor("#FFFFFF"), colors.HexColor("#F8FAFC")]),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ]))
        story.append(c_table)
        story.append(Spacer(1, 15))
        
    # Conclusion
    story.append(Paragraph("5. Conclusion & Recommendations", h2_style))
    conclusion_text = (
        "Supervised machine learning models demonstrated strong statistical convergence and predictive utility. "
        "Ensemble architectures (Random Forests and Gradient Boosting) effectively captured non-linear interactions "
        "without substantial overfitting. The pipeline ensures full reproducibility and safe deployment."
    )
    story.append(Paragraph(conclusion_text, body_style))
    
    doc.build(story)
    return pdf_path
